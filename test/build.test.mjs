import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildTheme } from '../src/build.mjs';
import { INTENTIONALLY_UNSET } from '../src/ui-map.mjs';
import { contrastRatio, composite } from '../src/contrast.mjs';

const VARIANTS = ['light', 'dark'];
const registry = JSON.parse(readFileSync('reference/vscode-color-keys.json', 'utf8')).keys;

test('every variant builds an object with the required top-level shape', () => {
  for (const v of VARIANTS) {
    const t = buildTheme(v);
    assert.equal(typeof t.name, 'string');
    assert.ok(['light', 'dark'].includes(t.type), `${v} has bad type "${t.type}"`);
    assert.equal(t.semanticHighlighting, true, `${v} must enable semanticHighlighting`);
    assert.equal(typeof t.colors, 'object');
    assert.ok(Array.isArray(t.tokenColors));
  }
});

test('light declares type "light"; dark declares "dark"', () => {
  assert.equal(buildTheme('light').type, 'light');
  assert.equal(buildTheme('dark').type, 'dark');
});

test('every emitted colour key exists in the VS Code registry', () => {
  for (const v of VARIANTS) {
    for (const key of Object.keys(buildTheme(v).colors)) {
      assert.ok(registry.includes(key), `${v}: "${key}" is not a documented VS Code colour key`);
    }
  }
});

test('every registry key is either set or explicitly declared unset', () => {
  for (const v of VARIANTS) {
    const set = new Set(Object.keys(buildTheme(v).colors));
    const gaps = registry.filter((k) => !set.has(k) && !INTENTIONALLY_UNSET.has(k));
    assert.equal(gaps.length, 0, `${v}: ${gaps.length} unaccounted keys, first 10: ${gaps.slice(0, 10).join(', ')}`);
  }
});

test('every colour value is a valid hex', () => {
  for (const v of VARIANTS) {
    for (const [k, val] of Object.entries(buildTheme(v).colors)) {
      assert.match(val, /^#[0-9a-f]{6}([0-9a-f]{2})?$/, `${v}: ${k} = "${val}" is not lowercase hex`);
    }
  }
});

// ── Foreground/background contrast, closed over the whole registry ──
//
// Fix round 1 found real WCAG failures (paper-coloured badge text on an
// unlightened accent fill, gauge fill == track, etc.) that no test caught,
// because nothing checked a *rendered pair* — only that individual palette
// roles cleared 4.5:1 against a ground in isolation. This closes that gap:
// for every emitted "*.foreground" key, find the background it actually
// renders against and assert the pair clears 4.5:1.
//
// Pairing rule: "corresponding *.background key" is resolved two ways —
//   1. Exact stem match: "x.foreground"/"x.background" or "xForeground"/"xBackground".
//   2. Fallback: no exact sibling, so the foreground falls back to its own
//      top-level namespace's plain background (e.g. "activityBar.inactiveForeground"
//      has no "activityBar.inactiveBackground", but the icon really is drawn
//      on "activityBar.background", so that's what it's paired against).
// A foreground with neither is a multi-context role (e.g. symbolIcon.*,
// gitDecoration.*'s many hosts) with no single correct answer — out of
// scope for this key-pair check by the same definition ("a corresponding
// *.background key").
//
// Compositing: when the resolved background is translucent, it is
// composited over what actually sits behind it before measuring contrast
// (a translucent overlay's own opaque container where one exists, else the
// representative host surface for that widget) — never measured against
// itself floating in a vacuum.
const isForegroundKey = (k) => k.endsWith('.foreground') || k.endsWith('Foreground');

function backgroundKeyFor(colors, fgKey) {
  const exact = fgKey.endsWith('.foreground')
    ? fgKey.slice(0, -'.foreground'.length) + '.background'
    : fgKey.slice(0, -'Foreground'.length) + 'Background';
  if (colors[exact] !== undefined) return exact;
  const ns = fgKey.split('.')[0];
  return [`${ns}.background`, `${ns}Background`].find((c) => colors[c] !== undefined) ?? null;
}

// Translucent backgrounds: the opaque surface actually sitting behind them,
// as a *key* into the same theme's colors (so it always reflects that
// variant's real resolved value, never a hand-copied hex).
const BEHIND_KEY = {
  'editorActionList.focusBackground': 'editorActionList.background',
  'editorSuggestWidget.selectedBackground': 'editorSuggestWidget.background',
  'editorInlayHint.background': 'editor.background',
  'editorInlayHint.parameterBackground': 'editor.background',
  'editorInlayHint.typeBackground': 'editor.background',
  'inputOption.activeBackground': 'input.background',
  'list.activeSelectionBackground': 'sideBar.background',
  'list.focusBackground': 'sideBar.background',
  'list.hoverBackground': 'sideBar.background',
  'menu.selectionBackground': 'menu.background',
  'peekViewResult.selectionBackground': 'peekViewResult.background',
  'quickInputList.focusBackground': 'quickInput.background',
  'radio.activeBackground': 'editor.background',
};

function resolveOpaque(colors, key) {
  const raw = colors[key];
  if (raw.length === 7) return raw; // #rrggbb — already opaque
  const behindKey = BEHIND_KEY[key];
  assert.ok(behindKey, `translucent background "${key}" (${raw}) has no declared BEHIND_KEY entry`);
  return composite(raw, resolveOpaque(colors, behindKey));
}

// Named exemptions only, each with a reason — see spec 3.1/5 rule 1 for why
// a mark used exactly as a mark (not carrying text) is held to a different,
// non-text bar than this 4.5:1 text check.
const CONTRAST_PAIR_EXEMPT = new Map([
  // (none at present — every discovered pair meets 4.5:1 directly)
]);

test('every foreground/background pair clears 4.5:1, compositing translucent fills over what sits behind them', () => {
  for (const v of VARIANTS) {
    const colors = buildTheme(v).colors;
    const fgKeys = Object.keys(colors).filter(isForegroundKey);
    let checked = 0;
    for (const fgKey of fgKeys) {
      const bgKey = backgroundKeyFor(colors, fgKey);
      if (!bgKey) continue; // no corresponding background key — out of scope, see note above
      if (CONTRAST_PAIR_EXEMPT.has(fgKey)) continue;
      checked++;
      const bg = resolveOpaque(colors, bgKey);
      const r = contrastRatio(colors[fgKey], bg);
      assert.ok(
        r >= 4.5,
        `${v}: ${fgKey} (${colors[fgKey]}) on ${bgKey} (${colors[bgKey]} -> ${bg}) is ${r.toFixed(2)}:1, need 4.5`,
      );
    }
    assert.ok(checked > 100, `${v}: only ${checked} foreground/background pairs found — pairing logic likely broken`);
  }
});

// ── VS Code theme-schema shape (spec §9.2) ──
//
// Hand-written shape assertions, not a schema-validation library (none is a
// project dependency). Checks the shape VS Code actually expects of a colour
// theme JSON file, plus the $schema pointer this project's buildTheme adds.
const HEX_RE = /^#[0-9a-f]{6}([0-9a-f]{2})?$/;
const FONT_STYLE_WORDS = new Set(['bold', 'italic', 'underline', 'strikethrough']);

test('every built theme matches the VS Code colour-theme shape', () => {
  for (const v of VARIANTS) {
    const t = buildTheme(v);

    assert.equal(t.$schema, 'vscode://schemas/color-theme', `${v}: $schema missing or wrong`);
    assert.equal(typeof t.name, 'string', `${v}: name must be a string`);
    assert.ok(t.name.length > 0, `${v}: name must not be empty`);
    assert.ok(['light', 'dark'].includes(t.type), `${v}: type must be "light" or "dark"`);
    assert.equal(typeof t.semanticHighlighting, 'boolean', `${v}: semanticHighlighting must be a boolean`);

    assert.equal(typeof t.colors, 'object', `${v}: colors must be an object`);
    assert.ok(t.colors !== null, `${v}: colors must not be null`);
    for (const [k, val] of Object.entries(t.colors)) {
      assert.match(val, HEX_RE, `${v}: colors["${k}"] = "${val}" is not a valid hex colour`);
    }

    assert.ok(Array.isArray(t.tokenColors), `${v}: tokenColors must be an array`);
    for (const rule of t.tokenColors) {
      assert.equal(typeof rule.name, 'string', `${v}: a tokenColors entry has a non-string name`);
      assert.ok(Array.isArray(rule.scope), `${v}: "${rule.name}" scope must be an array`);
      assert.ok(rule.scope.length > 0, `${v}: "${rule.name}" scope must not be empty`);
      for (const s of rule.scope) {
        assert.equal(typeof s, 'string', `${v}: "${rule.name}" has a non-string scope entry`);
      }
      assert.equal(typeof rule.settings, 'object', `${v}: "${rule.name}" settings must be an object`);
      assert.ok(rule.settings !== null, `${v}: "${rule.name}" settings must not be null`);
      assert.match(rule.settings.foreground, HEX_RE,
        `${v}: "${rule.name}" foreground "${rule.settings.foreground}" is not a valid hex colour`);
      if (rule.settings.fontStyle !== undefined) {
        assert.equal(typeof rule.settings.fontStyle, 'string',
          `${v}: "${rule.name}" fontStyle must be a string`);
        const words = rule.settings.fontStyle.split(' ');
        for (const w of words) {
          assert.ok(FONT_STYLE_WORDS.has(w),
            `${v}: "${rule.name}" fontStyle word "${w}" is not one of bold/italic/underline/strikethrough`);
        }
      }
    }
  }
});

test('the committed theme files match a fresh build', () => {
  const files = {
    light: 'themes/section_plate_light.json',
    dark:  'themes/section_plate_dark.json',
  };
  for (const [v, path] of Object.entries(files)) {
    const onDisk = JSON.parse(readFileSync(path, 'utf8'));
    assert.deepEqual(onDisk, buildTheme(v), `${path} is stale — run "npm run build"`);
  }
});
