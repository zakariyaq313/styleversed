import { hexToSrgb, oklchToSrgb, srgbToHex, srgbToOklch, type Oklch } from './convert.ts';
import { toSrgbGamut } from './gamut.ts';

const NUMBER = String.raw`(-?\d*\.?\d+)`;
const OKLCH = new RegExp(
  String.raw`^oklch\(\s*${NUMBER}(%?)\s+${NUMBER}\s+${NUMBER}(?:deg)?\s*\)$`,
);

/**
 * Reads a plain `oklch(L C H)` colour, the form tokens.css and deriveTheme write.
 * Returns null for anything else (other syntaxes, relative colours, alpha).
 */
export function parseOklch(text: string): Oklch | null {
  const match = OKLCH.exec(text.trim());
  if (!match) return null;
  const [, l = '', percent, c = '', h = ''] = match;
  return [percent ? Number(l) / 100 : Number(l), Number(c), Number(h)];
}

const round = (n: number, places: number) => Number(n.toFixed(places));

/** A colour for CSS: gamut-mapped first (CSS Color 4), so no browser clips it and shifts its hue. */
export function cssColor(color: Oklch): string {
  const [l, c, h] = toSrgbGamut(color);
  return `oklch(${String(round(l, 4))} ${String(round(c, 4))} ${String(round(h, 2))})`;
}

/** The #rrggbb code people type and paste, from a gamut-mapped colour. */
export const oklchToHex = (color: Oklch): string => srgbToHex(oklchToSrgb(toSrgbGamut(color)));

/** Reads a six-digit colour code, with or without the hash; null for anything else. */
export function hexToOklch(text: string): Oklch | null {
  const code = text.trim().replace(/^#?/, '#');
  return /^#[0-9a-f]{6}$/i.test(code) ? srgbToOklch(hexToSrgb(code)) : null;
}
