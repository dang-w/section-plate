import test from 'node:test';
import assert from 'node:assert/strict';
import { relativeLuminance, contrastRatio, composite } from '../src/contrast.mjs';
import {
  LIGHT_GROUND, LIGHT_INK, LIGHT_TEXT_ACCENT, LIGHT_CODE_HUE, LIGHT_ANSI,
  DARK_GROUND, DARK_INK, DARK_ACCENT, DARK_CODE_HUE, DARK_ANSI, ALL_PALETTE_HEXES,
} from '../src/palette.mjs';

test('relativeLuminance: black is 0, white is 1', () => {
  assert.equal(relativeLuminance('#000000'), 0);
  assert.equal(relativeLuminance('#ffffff'), 1);
});

test('contrastRatio: black on white is 21:1', () => {
  assert.equal(Math.round(contrastRatio('#000000', '#ffffff')), 21);
});

test('contrastRatio is order-independent', () => {
  assert.equal(
    contrastRatio('#2a2a2a', '#fff8e7'),
    contrastRatio('#fff8e7', '#2a2a2a'),
  );
});

test('contrastRatio: known SECTION value — ink-1 on paper is 13.56', () => {
  assert.equal(contrastRatio('#2a2a2a', '#fff8e7').toFixed(2), '13.56');
});

test('composite: fully opaque alpha returns the foreground unchanged', () => {
  assert.equal(composite('#ff4f00ff', '#fff8e7'), '#ff4f00');
});

test('composite: fully transparent returns the background', () => {
  assert.equal(composite('#ff4f0000', '#fff8e7'), '#fff8e7');
});

test('composite: 50% alpha lands halfway', () => {
  // alpha byte 0x80 = 128; 255*(1 - 128/255) = 127.0 exactly -> 0x7f
  assert.equal(composite('#00000080', '#ffffff'), '#7f7f7f');
});

test('composite: a 6-digit hex passes through untouched', () => {
  assert.equal(composite('#c43c00', '#fff8e7'), '#c43c00');
});

const AT_LEAST = 4.5;

test('light inks 1-3 are readable on paper', () => {
  for (const k of ['ink1', 'ink2', 'ink3']) {
    const r = contrastRatio(LIGHT_INK[k], LIGHT_GROUND.paper);
    assert.ok(r >= AT_LEAST, `${k} ${LIGHT_INK[k]} is ${r.toFixed(2)}:1, need ${AT_LEAST}`);
  }
});

test('light text accents are readable on paper', () => {
  for (const [k, hex] of Object.entries(LIGHT_TEXT_ACCENT)) {
    const r = contrastRatio(hex, LIGHT_GROUND.paper);
    assert.ok(r >= AT_LEAST, `${k} ${hex} is ${r.toFixed(2)}:1, need ${AT_LEAST}`);
  }
});

test('light code hues are readable on paper', () => {
  for (const [k, hex] of Object.entries(LIGHT_CODE_HUE)) {
    const r = contrastRatio(hex, LIGHT_GROUND.paper);
    assert.ok(r >= AT_LEAST, `${k} ${hex} is ${r.toFixed(2)}:1, need ${AT_LEAST}`);
  }
});

test('all 16 light ANSI colours are readable on paper', () => {
  for (const [k, hex] of Object.entries(LIGHT_ANSI)) {
    const r = contrastRatio(hex, LIGHT_GROUND.paper);
    assert.ok(r >= AT_LEAST, `ansi ${k} ${hex} is ${r.toFixed(2)}:1, need ${AT_LEAST}`);
  }
});

test('dark inks 1-3 are readable on the dark ground', () => {
  for (const k of ['ink1', 'ink2', 'ink3']) {
    const r = contrastRatio(DARK_INK[k], DARK_GROUND.editor);
    assert.ok(r >= AT_LEAST, `${k} ${DARK_INK[k]} is ${r.toFixed(2)}:1, need ${AT_LEAST}`);
  }
});

// ink3 clears 4.5:1 on three of the four dark chrome-ish grounds; `status`
// is the one exception (4.20:1, below AT_LEAST). This is a known, named gap
// in the palette value itself, not a currently-emitted bug: no key in
// ui-map.mjs pairs ink3 or ink3Chrome (which falls back to plain ink3 on
// dark — see roles() in ui-map.mjs) with statusBg. Status-bar text there
// always uses ink2 or heavier. Exempted by name, never by lowering the
// threshold — see spec section 3.2/3.3 for the ink-3-chrome discussion this
// extends. If a future statusBar-context key ever routes ink3-weight text
// onto statusBg, the foreground/background pairwise test in build.test.mjs
// catches that concrete pairing directly, from the real built theme.
const DARK_CHROME_INK3_EXEMPT = new Set(['status']);

test('dark ink3 is readable on every dark chrome ground it is actually used on', () => {
  for (const [k, hex] of Object.entries(DARK_GROUND)) {
    if (k === 'border' || DARK_CHROME_INK3_EXEMPT.has(k)) continue;
    const r = contrastRatio(DARK_INK.ink3, hex);
    assert.ok(r >= AT_LEAST, `ink3 on dark ${k} (${hex}) is ${r.toFixed(2)}:1, need ${AT_LEAST}`);
  }
});

test('dark accents are readable on the dark ground', () => {
  for (const [k, hex] of Object.entries(DARK_ACCENT)) {
    const r = contrastRatio(hex, DARK_GROUND.editor);
    assert.ok(r >= AT_LEAST, `${k} ${hex} is ${r.toFixed(2)}:1, need ${AT_LEAST}`);
  }
});

// Spec §3.3: the light code hues do not survive the move to a dark ground
// (#3f6a86 is 2.93:1, #43705f is 3.02:1 on #1d1c1a) — the dark variant uses
// its own pair, the dark ANSI blue/cyan, checked here directly.
test('dark code hues are readable on the dark ground', () => {
  for (const [k, hex] of Object.entries(DARK_CODE_HUE)) {
    const r = contrastRatio(hex, DARK_GROUND.editor);
    assert.ok(r >= AT_LEAST, `${k} ${hex} is ${r.toFixed(2)}:1, need ${AT_LEAST}`);
  }
});

// black/brightBlack are the dim roles — they are MEANT to sit near the ground.
// Exempted by name, never by lowering the threshold. See spec section 6.
const DARK_ANSI_DIM_EXEMPT = new Set(['black', 'brightBlack']);

test('dark ANSI colours are readable, except the named dim roles', () => {
  for (const [k, hex] of Object.entries(DARK_ANSI)) {
    if (DARK_ANSI_DIM_EXEMPT.has(k)) continue;
    const r = contrastRatio(hex, DARK_GROUND.editor);
    assert.ok(r >= AT_LEAST, `ansi ${k} ${hex} is ${r.toFixed(2)}:1, need ${AT_LEAST}`);
  }
});

test('ALL_PALETTE_HEXES contains every declared colour, lowercased', () => {
  assert.ok(ALL_PALETTE_HEXES.has('#fff8e7'));
  assert.ok(ALL_PALETTE_HEXES.has('#ff4f00'));
  assert.ok(ALL_PALETTE_HEXES.has('#1d1c1a'));
  for (const hex of ALL_PALETTE_HEXES) {
    assert.match(hex, /^#[0-9a-f]{6}$/, `${hex} must be lowercase 6-digit hex`);
  }
});
