/**
 * WCAG 2.x contrast (CLAUDE.md §8.1). Always measured on gamut-mapped sRGB, never
 * approximated from OKLCH lightness: two colours with equal L can differ a lot in
 * luminance once hue and chroma are counted.
 */
import { clampRgb, oklchToSrgb, srgbToLinear, type Oklch, type Rgb } from './convert.ts';
import { toSrgbGamut } from './gamut.ts';

/** WCAG relative luminance of a gamma-encoded, in-gamut sRGB colour. */
export function relativeLuminance(rgb: Rgb): number {
  const [r, g, b] = srgbToLinear(rgb);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Gamut mapping lands within float noise of the sRGB cube; the clamp removes that noise.
const luminanceOf = (color: Oklch): number =>
  relativeLuminance(clampRgb(oklchToSrgb(toSrgbGamut(color))));

/** WCAG contrast ratio, from 1 (identical) to 21 (black on white). Order doesn't matter. */
export function contrastRatio(a: Oklch, b: Oklch): number {
  const la = luminanceOf(a);
  const lb = luminanceOf(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
