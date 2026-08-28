import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTokenColors } from '../src/scope-map.mjs';
import { contrastRatio } from '../src/contrast.mjs';
import { LIGHT_GROUND, DARK_GROUND, LIGHT_CODE_HUE, DARK_CODE_HUE } from '../src/palette.mjs';

const VARIANTS = ['light', 'dark'];
const bgFor = (v) => (v === 'dark' ? DARK_GROUND.editor : LIGHT_GROUND.paper);
const flat = (v) => buildTokenColors(v);

const scopeIndex = (rules) => {
  const idx = new Map();
  for (const rule of rules) for (const s of rule.scope) idx.set(s, rule.settings);
  return idx;
};

test('every rule is well formed', () => {
  for (const v of VARIANTS) {
    for (const rule of flat(v)) {
      assert.equal(typeof rule.name, 'string', `${v}: rule missing name`);
      assert.ok(Array.isArray(rule.scope) && rule.scope.length > 0, `${v}: ${rule.name} has no scopes`);
      assert.ok(rule.settings.foreground, `${v}: ${rule.name} has no foreground`);
    }
  }
});

test('no scope is defined twice within a variant', () => {
  for (const v of VARIANTS) {
    const seen = new Set();
    for (const rule of flat(v)) {
      for (const s of rule.scope) {
        assert.ok(!seen.has(s), `${v}: scope "${s}" defined more than once`);
        seen.add(s);
      }
    }
  }
});

test('the required scope families are all covered', () => {
  const required = [
    'comment', 'string', 'constant.numeric', 'keyword', 'storage',
    'entity.name.function', 'entity.name.type', 'variable', 'invalid',
    'punctuation.definition', 'keyword.operator',
  ];
  for (const v of VARIANTS) {
    const covered = new Set(flat(v).flatMap((r) => r.scope));
    for (const need of required) {
      const hit = [...covered].some((s) => s === need || s.startsWith(`${need}.`));
      assert.ok(hit, `${v}: no rule covers "${need}"`);
    }
  }
});

test('every token foreground clears 4.5:1 on its editor background', () => {
  for (const v of VARIANTS) {
    for (const rule of flat(v)) {
      const r = contrastRatio(rule.settings.foreground, bgFor(v));
      assert.ok(r >= 4.5, `${v}: ${rule.name} ${rule.settings.foreground} is ${r.toFixed(2)}:1`);
    }
  }
});

test('comments and markup.italic are the only italic rules', () => {
  // Spec §4 (amended): italic is for comments, and for markup.italic — the
  // scope is itself an instruction to render italic. This is a named,
  // single-scope allowance, not a blanket exemption: a keyword, type,
  // variable or function rule turning up here still fails the test.
  for (const v of VARIANTS) {
    for (const rule of flat(v)) {
      if (rule.settings.fontStyle?.includes('italic')) {
        const isComment = /comment/.test(rule.name.toLowerCase());
        const isMarkupItalic = rule.scope.length === 1 && rule.scope[0] === 'markup.italic';
        assert.ok(
          isComment || isMarkupItalic,
          `${v}: "${rule.name}" is italic but is neither a comment nor exactly the markup.italic scope`,
        );
      }
    }
  }
});

// Spec §4: no syntax rule is bold. Bold on Function existed only because the
// now-removed doctrinal variants had no hue for the job; both variants now
// carry a hue for functions, so hue-plus-weight would be decoration.
test('functions carry a hue, not bold, in both variants', () => {
  for (const v of VARIANTS) {
    const s = scopeIndex(flat(v)).get('entity.name.function');
    assert.ok(!s.fontStyle?.includes('bold'), `${v}: functions must not be bold — the hue carries the distinction`);
  }
  assert.equal(scopeIndex(flat('light')).get('entity.name.function').foreground, LIGHT_CODE_HUE.slate);
  assert.equal(scopeIndex(flat('dark')).get('entity.name.function').foreground, DARK_CODE_HUE.slate);
});
