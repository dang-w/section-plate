// Pre-package contrast gate. Exits non-zero on any failure.
// Run by `npm run verify` before `vsce package`.
import { buildTheme } from '../src/build.mjs';
import { contrastRatio, composite } from '../src/contrast.mjs';

const FLOOR = 4.5;
const VARIANTS = ['light', 'dark'];

// Exempt by explicit key name with a reason. NEVER by lowering FLOOR.
const EXEMPT = new Map([
  ['terminal.ansiBlack', 'dim role — meant to sit near the ground'],
  ['terminal.ansiBrightBlack', 'dim role — meant to sit near the ground'],
]);

let failures = 0, checked = 0;
for (const v of VARIANTS) {
  const t = buildTheme(v);
  const bg = t.colors['editor.background'];
  for (const rule of t.tokenColors) {
    checked++;
    const r = contrastRatio(rule.settings.foreground, bg);
    if (r < FLOOR) { failures++; console.error(`FAIL ${v} token "${rule.name}" ${r.toFixed(2)}:1`); }
  }
  for (const [k, val] of Object.entries(t.colors)) {
    if (!k.endsWith('.foreground')) continue;
    const bk = k.replace(/\.foreground$/, '.background');
    if (!t.colors[bk]) continue;
    if (EXEMPT.has(k)) continue;
    checked++;
    const r = contrastRatio(val, composite(t.colors[bk], bg));
    if (r < FLOOR) { failures++; console.error(`FAIL ${v} ${k} on ${bk} ${r.toFixed(2)}:1`); }
  }
  for (const [name, hex] of Object.entries(t.colors)) {
    if (!name.startsWith('terminal.ansi')) continue;
    if (EXEMPT.has(name)) continue;
    checked++;
    const r = contrastRatio(hex, t.colors['terminal.background'] ?? bg);
    if (r < FLOOR) { failures++; console.error(`FAIL ${v} ${name} ${r.toFixed(2)}:1`); }
  }
}
console.log(`${checked} pairings checked, ${failures} below ${FLOOR}:1`);
process.exit(failures ? 1 : 0);
