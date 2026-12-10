import type { Oklch } from './convert.ts';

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
