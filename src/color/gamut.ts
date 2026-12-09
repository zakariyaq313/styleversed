/**
 * sRGB gamut checks and the CSS Color 4 gamut-mapping algorithm (CLAUDE.md §8.1).
 * https://www.w3.org/TR/css-color-4/#binsearch
 *
 * Naive clipping shifts hue. CSS Color 4 instead lowers chroma at constant lightness
 * and hue, and stops as soon as the clipped colour is within one just-noticeable
 * difference (deltaEOK 0.02) of the chroma-reduced one.
 */
import {
  clampRgb,
  oklchToOklab,
  oklchToSrgb,
  srgbToOklch,
  type Oklch,
  type Rgb,
} from './convert.ts';

const JND = 0.02;
const EPSILON = 0.0001;

const WHITE: Oklch = [1, 0, 0];
const BLACK: Oklch = [0, 0, 0];

const rgbInGamut = (rgb: Rgb, epsilon: number): boolean =>
  rgb.every((x) => x >= -epsilon && x <= 1 + epsilon);

/** Whether a colour is displayable in sRGB, within `epsilon` per channel. */
export const inSrgbGamut = (color: Oklch, epsilon = 0): boolean =>
  rgbInGamut(oklchToSrgb(color), epsilon);

/** Euclidean distance in OKLab. 0.02 is roughly one just-noticeable difference. */
export function deltaEOK(a: Oklch, b: Oklch): number {
  const [l1, a1, b1] = oklchToOklab(a);
  const [l2, a2, b2] = oklchToOklab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
}

const clip = (color: Oklch): Oklch => srgbToOklch(clampRgb(oklchToSrgb(color)));

/** Maps any OKLCH colour into the sRGB gamut. In-gamut colours come back unchanged. */
export function toSrgbGamut(origin: Oklch): Oklch {
  const [l, c, h] = origin;
  if (l >= 1) return WHITE;
  if (l <= 0) return BLACK;
  if (inSrgbGamut(origin)) return origin;

  let clipped = clip(origin);
  if (deltaEOK(clipped, origin) < JND) return clipped;

  let min = 0;
  let max = c;
  let minInGamut = true;

  while (max - min > EPSILON) {
    const chroma = (min + max) / 2;
    const current: Oklch = [l, chroma, h];

    if (minInGamut && inSrgbGamut(current)) {
      min = chroma;
      continue;
    }

    clipped = clip(current);
    const e = deltaEOK(clipped, current);
    if (e < JND) {
      if (JND - e < EPSILON) break;
      minInGamut = false;
      min = chroma;
    } else {
      max = chroma;
    }
  }
  return clipped;
}
