import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTheme } from '../src/build.mjs';
import {
  ALL_PALETTE_HEXES, LIGHT_MARK_ACCENT, LIGHT_TEXT_ACCENT, DARK_ACCENT,
  LIGHT_CODE_HUE, DARK_CODE_HUE,
} from '../src/palette.mjs';
import { buildTokenColors } from '../src/scope-map.mjs';

const VARIANTS = ['light', 'dark'];
const base = (hex) => hex.slice(0, 7).toLowerCase(); // drop any alpha suffix

test('palette closure: no colour outside the declared palette is ever emitted', () => {
  for (const v of VARIANTS) {
    const t = buildTheme(v);
    for (const [k, val] of Object.entries(t.colors)) {
      assert.ok(ALL_PALETTE_HEXES.has(base(val)),
        `${v}: colors["${k}"] = ${val} is not in the declared palette`);
    }
    for (const rule of t.tokenColors) {
      assert.ok(ALL_PALETTE_HEXES.has(base(rule.settings.foreground)),
        `${v}: token "${rule.name}" uses ${rule.settings.foreground}, not in the declared palette`);
    }
  }
});

// Both variants are keyed now (spec §2), each with its own ground's slate/
// verdigris pair (spec §3.4) — the light pair does not survive the move to
// a dark ground, so each variant must use only its own pair, never the
// other ground's.
test('each variant uses its own ground code hues, never the other ground\'s', () => {
  const used = (t) => new Set(t.tokenColors.map((r) => base(r.settings.foreground)));
  const light = used(buildTheme('light'));
  const dark = used(buildTheme('dark'));
  assert.ok(light.has(LIGHT_CODE_HUE.slate), 'light must use its own slate');
  assert.ok(light.has(LIGHT_CODE_HUE.verdigris), 'light must use its own verdigris');
  assert.ok(!light.has(DARK_CODE_HUE.slate), 'light must not use the dark slate');
  assert.ok(!light.has(DARK_CODE_HUE.verdigris), 'light must not use the dark verdigris');
  assert.ok(dark.has(DARK_CODE_HUE.slate), 'dark must use its own slate');
  assert.ok(dark.has(DARK_CODE_HUE.verdigris), 'dark must use its own verdigris');
  assert.ok(!dark.has(LIGHT_CODE_HUE.slate), 'dark must not use the light slate');
  assert.ok(!dark.has(LIGHT_CODE_HUE.verdigris), 'dark must not use the light verdigris');
});

test('mark accents never appear as token text on the light variant', () => {
  // Spec 3.1: the true site hexes are for MARKS. Syntax text uses the
  // darkened set. Dark has no mark/text split (spec 3.1/3.3) — its one
  // accent set is legitimately both, so this check is light-only.
  const marks = new Set(Object.values(LIGHT_MARK_ACCENT).map(base));
  for (const rule of buildTheme('light').tokenColors) {
    assert.ok(!marks.has(base(rule.settings.foreground)),
      `light: token "${rule.name}" uses mark accent ${rule.settings.foreground} as text`);
  }
});

test('the status bar is a title block, never a colour slab', () => {
  // Spec 5 rule 2. The status bar background must be a ground tone, never an accent.
  const accents = new Set([
    ...Object.values(LIGHT_MARK_ACCENT).map(base),
    ...Object.values(LIGHT_TEXT_ACCENT).map(base),
    ...Object.values(DARK_ACCENT).map(base),
  ]);
  for (const v of VARIANTS) {
    const c = buildTheme(v).colors;
    for (const key of ['statusBar.background', 'statusBar.noFolderBackground', 'statusBar.debuggingBackground']) {
      assert.ok(!accents.has(base(c[key])),
        `${v}: ${key} = ${c[key]} is an accent — the status bar must stay a title block`);
    }
  }
});

test('the cursor is always the Active accent — "the thing changing now"', () => {
  for (const v of VARIANTS) {
    const c = buildTheme(v).colors;
    assert.equal(base(c['editorCursor.foreground']), '#ff4f00', `${v}: cursor must be Active`);
    assert.equal(base(c['editorLineNumber.activeForeground']), '#ff4f00', `${v}: active line number must be Active`);
  }
});

// The code hues exist for CODE SEMANTICS — functions, types, constants,
// numbers. Markup, punctuation and diff rules must never pick them up.
// Three separate rules leaked keyed-conditional colour onto markup during
// Task 4 (Markdown link, attribute names, and the Type rule's keywords); this
// asserts the class cannot recur, in either variant, against its own
// ground's hue pair.
const CODE_HUE_ROLES = new Set(['Function', 'Type', 'Constant', 'Number']);

test('the code hues appear ONLY on code-semantic rules', () => {
  for (const v of VARIANTS) {
    const hues = new Set(Object.values(v === 'dark' ? DARK_CODE_HUE : LIGHT_CODE_HUE));
    for (const rule of buildTokenColors(v)) {
      if (hues.has(rule.settings.foreground)) {
        assert.ok(CODE_HUE_ROLES.has(rule.name),
          `${v}: "${rule.name}" uses a code hue but is not a code-semantic rule`);
      }
    }
  }
});

// Task 3 shipped a multi-cursor primary in the wrong colour because the mark
// invariant only named three keys. Name the whole family.
const MARK_KEYS = [
  'editorCursor.foreground', 'terminalCursor.foreground',
  'editorMultiCursor.primary.foreground', 'editorLineNumber.activeForeground',
  'tab.activeBorderTop', 'focusBorder', 'progressBar.background',
  'activityBar.activeBorder', 'panelTitle.activeBorder', 'list.focusOutline',
];

test('every mark-role key is the Active accent in every variant', () => {
  for (const v of VARIANTS) {
    const c = buildTheme(v).colors;
    for (const key of MARK_KEYS) {
      assert.equal(base(c[key]), '#ff4f00', `${v}: ${key} must be the Active mark`);
    }
  }
});

// A token that renders in exactly the body colour with no weight or style is
// readable, in-palette, and invisible. Two such bugs shipped in Task 4.
test('no token rule is body-coloured with no distinguishing weight or style', () => {
  // Body-coloured with no weight is INTENTIONAL for exactly one rule:
  // 'Variable' IS the body colour by definition, in every variant. 'Type'
  // used to be exempt too, in the now-removed doctrinal variants, which
  // separated function from type/variable by weight rather than hue. Both
  // variants now carry a hue for Type (spec §4 table), so that exemption is
  // obsolete — removing it is a strengthening of this test, not a loosening.
  const isBodyDefaultOk = (variant, name) => name === 'Variable';
  for (const v of VARIANTS) {
    const body = buildTheme(v).colors['editor.foreground'];
    for (const rule of buildTokenColors(v)) {
      if (isBodyDefaultOk(v, rule.name)) continue;
      if (rule.settings.foreground !== body) continue;
      assert.ok(rule.settings.fontStyle,
        `${v}: "${rule.name}" is body-coloured with no weight or style — invisible`);
    }
  }
});
