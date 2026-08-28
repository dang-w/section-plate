// Snapshots VS Code's documented theme-colour keys so coverage tests run
// offline and deterministically. Re-run when targeting a newer VS Code.
import { writeFileSync, mkdirSync } from 'node:fs';

const URL_ = 'https://code.visualstudio.com/api/references/theme-color';

// Keys appear in the docs as inline code spans, e.g. `editor.background`.
// Shape: one or more dot-separated camelCase segments, at least one dot.
const KEY_RE = /<code>([a-z][A-Za-z0-9]*(?:\.[a-zA-Z][A-Za-z0-9]*)+)<\/code>/g;

// VS Code's "Base colors" have NO dot, so KEY_RE cannot see them. They are a
// small closed set, so they are enumerated — but each is verified present on the
// page below, so this can never invent a key that does not exist.
const DOTLESS_BASE_COLORS = [
  'contrastActiveBorder', 'contrastBorder', 'descriptionForeground',
  'disabledForeground', 'errorForeground', 'focusBorder', 'foreground',
];

const res = await fetch(URL_);
if (!res.ok) throw new Error(`Fetch failed: ${res.status} ${res.statusText}`);
const html = await res.text();

const dotless = DOTLESS_BASE_COLORS.filter((k) => html.includes(`<code>${k}</code>`));
if (dotless.length !== DOTLESS_BASE_COLORS.length) {
  const absent = DOTLESS_BASE_COLORS.filter((k) => !dotless.includes(k));
  throw new Error(`Base colours missing from the page: ${absent.join(', ')}. Page shape changed.`);
}

const keys = [...new Set([...[...html.matchAll(KEY_RE)].map((m) => m[1]), ...dotless])]
  // `workbench.colorCustomizations` and `editor.tokenColorCustomizations` are
  // SETTINGS keys, not colour keys. They appear in prose on the same page.
  .filter((k) => !/[Cc]olorCustomizations$/.test(k))
  .sort();

if (keys.length < 400) {
  throw new Error(`Only found ${keys.length} keys — the page shape probably changed. Not writing a bad snapshot.`);
}

mkdirSync('reference', { recursive: true });
writeFileSync(
  'reference/vscode-color-keys.json',
  JSON.stringify({ fetchedFrom: URL_, fetchedOn: new Date().toISOString().slice(0, 10), keys }, null, 2) + '\n',
);
console.log(`Wrote ${keys.length} keys to reference/vscode-color-keys.json`);
