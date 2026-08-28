const clampByte = (n) => Math.max(0, Math.min(255, n));

function channels(hex) {
  const h = hex.replace('#', '');
  if (h.length !== 6 && h.length !== 8) {
    throw new Error(`Expected 6- or 8-digit hex, got "${hex}"`);
  }
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
  return { r, g, b, a };
}

const toHex = (n) => clampByte(Math.round(n)).toString(16).padStart(2, '0');

/** Composite a possibly-translucent colour over an opaque background. */
export function composite(fg, bg) {
  const f = channels(fg);
  if (f.a === 1) return `#${toHex(f.r)}${toHex(f.g)}${toHex(f.b)}`;
  const b = channels(bg);
  const mix = (fc, bc) => fc * f.a + bc * (1 - f.a);
  return `#${toHex(mix(f.r, b.r))}${toHex(mix(f.g, b.g))}${toHex(mix(f.b, b.b))}`;
}

/** WCAG 2.x relative luminance. Input must be opaque. */
export function relativeLuminance(hex) {
  const { r, g, b } = channels(hex);
  const lin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio. Translucent foregrounds are composited over `b` first. */
export function contrastRatio(a, b) {
  const fg = relativeLuminance(composite(a, b));
  const bg = relativeLuminance(composite(b, b));
  const [hi, lo] = fg >= bg ? [fg, bg] : [bg, fg];
  return (hi + 0.05) / (lo + 0.05);
}
