// The single source of truth. If a colour is not in this file, it may not
// appear in a built theme (enforced by test/doctrine.test.mjs).
// Values copied verbatim from docs/superpowers/specs/2026-08-24-section-plate-design.md

export const LIGHT_GROUND = {
  paper:  '#fff8e7', // editor.background
  zone:   '#f5f0e6', // sidebar, panel, inactive tabs, current-line
  desk:   '#e9e2d0', // activity bar, title bar, status bar
  border: '#d8d0bd', // all chrome dividers
};

export const LIGHT_INK = {
  ink1: '#2a2a2a', // body text            13.56:1
  ink2: '#555555', // punctuation, 2nd UI   7.04:1
  ink3: '#7a7165', // comments, dimmed      4.53:1 — measured on `paper` only; see ink3Chrome
  // Same weight as ink3, for UI text on the darker chrome grounds (desk /
  // paper-zone), where ink3 itself falls to 3.71:1 and fails. Comments stay
  // on ink3 — they live on the editor ground, where ink3 is correct.
  ink3Chrome: '#6b6255', // 4.64:1 on desk, 5.28:1 on zone, 5.66:1 on paper
  ink4: '#c9c1b0', // guides, rulers, hairlines (non-text)
};

// Accents rendered as TEXT — darkened so they clear 4.5:1 on paper.
export const LIGHT_TEXT_ACCENT = {
  active:   '#c43c00', // 4.97:1
  metadata: '#8f5f00', // 5.21:1
  alert:    '#c42818', // 5.41:1
};

// Accents rendered as MARKS — the true site hexes, kept unchanged.
export const LIGHT_MARK_ACCENT = {
  active:   '#ff4f00',
  metadata: '#f0a300',
  alert:    '#e03020',
};

export const LIGHT_ANSI = {
  black:   '#2a2a2a', red:   '#c42818', green:   '#4a7038', yellow: '#8f5f00',
  blue:    '#3f6a86', magenta: '#8a4a72', cyan:   '#43705f', white:  '#555555',
  brightBlack: '#6b6357', brightRed:   '#d81f14',
  brightGreen: '#3f7a22', brightYellow:'#9e6300',
  brightBlue:  '#2f6f9c', brightMagenta:'#9c3f7f',
  brightCyan:  '#2f7a5f', brightWhite: '#2a2a2a',
};

// Code hues (spec 3.4): functions/constants/numbers get slate, classes/types
// get verdigris. Deliberately identical to LIGHT_ANSI.blue / .cyan — the
// theme adds no new colour here, it lifts the terminal's own blue and cyan
// into the editor. Referenced (not re-typed) so palette closure holds.
export const LIGHT_CODE_HUE = {
  slate:     LIGHT_ANSI.blue,
  verdigris: LIGHT_ANSI.cyan,
};

export const DARK_GROUND = {
  editor:  '#1d1c1a',
  chrome1: '#191817', // sidebar, panel
  chrome2: '#161514', // activity bar, title bar
  status:  '#232220',
  border:  '#2e2c29',
};

export const DARK_INK = {
  ink1: '#ede4d3', // 13.49:1
  ink2: '#a89f92', //  6.52:1
  ink3: '#8a8279', //  4.50:1
  ink4: '#3a3835', // non-text
};

// No mark/text split on dark — the site hexes already clear the floor here.
export const DARK_ACCENT = {
  active:   '#ff4f00', // 5.17:1
  metadata: '#f0a300', // 8.06:1
  alert:    '#e8503f', // 4.58:1 (lifted from #e03020, which is 3.74:1 here)
};

export const DARK_ANSI = {
  black:   '#3a3835', red:   '#e8503f', green:   '#8fae7a', yellow: '#f0a300',
  blue:    '#7fa8c4', magenta: '#c48fb0', cyan:   '#8fc4ae', white:  '#a89f92',
  brightBlack: '#5c564e', brightRed:   '#f06a58',
  brightGreen: '#a6c294', brightYellow:'#f5bb40',
  brightBlue:  '#9cbfd6', brightMagenta:'#d6a8c2',
  brightCyan:  '#a8d6c2', brightWhite: '#ede4d3',
};

// Code hues on the dark ground (spec 3.4): the light pair does not survive
// the move to a dark ground (#3f6a86 is 2.93:1, #43705f is 3.02:1 on
// #1d1c1a) — this is the dark ANSI blue/cyan instead, same reasoning as
// LIGHT_CODE_HUE. Referenced, not re-typed, so palette closure holds.
export const DARK_CODE_HUE = {
  slate:     DARK_ANSI.blue,
  verdigris: DARK_ANSI.cyan,
};

// A shadow is an absence of light, not a palette colour. ink-1 is
// theme-relative (near-white on Dark), so it must never stand in for a
// shadow — always this, always at low alpha, in both variants.
export const SHADOW = '#000000';

const GROUPS = [
  LIGHT_GROUND, LIGHT_INK, LIGHT_TEXT_ACCENT, LIGHT_MARK_ACCENT,
  LIGHT_ANSI, LIGHT_CODE_HUE, DARK_GROUND, DARK_INK, DARK_ACCENT, DARK_ANSI,
  DARK_CODE_HUE,
];

/** Every hex this project is allowed to emit. */
export const ALL_PALETTE_HEXES = new Set(
  [...GROUPS.flatMap((g) => Object.values(g)), SHADOW].map((h) => h.toLowerCase()),
);
