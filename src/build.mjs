import { writeFileSync, mkdirSync } from 'node:fs';
import { buildUiColors } from './ui-map.mjs';
import { buildTokenColors } from './scope-map.mjs';

const META = {
  light: { name: 'Section Plate Light', type: 'light', file: 'section_plate_light.json' },
  dark:  { name: 'Section Plate Dark',  type: 'dark',  file: 'section_plate_dark.json'  },
};

export function buildTheme(variant) {
  const m = META[variant];
  if (!m) throw new Error(`Unknown variant "${variant}"`);
  return {
    $schema: 'vscode://schemas/color-theme',
    name: m.name,
    type: m.type,
    semanticHighlighting: true,
    colors: buildUiColors(variant),
    tokenColors: buildTokenColors(variant),
  };
}

export function buildAll() {
  mkdirSync('themes', { recursive: true });
  for (const [variant, m] of Object.entries(META)) {
    const path = `themes/${m.file}`;
    writeFileSync(path, JSON.stringify(buildTheme(variant), null, 2) + '\n');
    console.log(`Wrote ${path}`);
  }
}

// Only build when run directly, so importing for tests has no side effects.
if (import.meta.url === `file://${process.argv[1]}`) buildAll();
