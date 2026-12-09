/**
 * Test-only bridge to colorjs.io, the reference oracle (CLAUDE.md §4).
 * Never import this from production code.
 */
import Color from 'colorjs.io';
import fc from 'fast-check';
import type { Oklch, Rgb } from './convert.ts';

const tuple = (coords: readonly (number | null)[]): [number, number, number] => [
  coords[0] ?? 0,
  coords[1] ?? 0,
  coords[2] ?? 0,
];

export const oracle = {
  oklchToSrgb: (c: Oklch): Rgb => tuple(new Color('oklch', [...c]).to('srgb').coords),
  srgbToOklch: (c: Rgb): Oklch => tuple(new Color('srgb', [...c]).to('oklch').coords),
  toSrgbGamut: (c: Oklch): Oklch =>
    tuple(new Color('oklch', [...c]).toGamut({ method: 'css', space: 'srgb' }).coords),
  deltaEOK: (a: Oklch, b: Oklch): number =>
    new Color('oklch', [...a]).deltaE(new Color('oklch', [...b]), 'OK'),
  contrast: (a: Rgb, b: Rgb): number =>
    new Color('srgb', [...a]).contrast(new Color('srgb', [...b]), 'WCAG21'),
};

const unit = fc.double({ min: 0, max: 1, noNaN: true });

export const arbitrary = {
  /** Any OKLCH colour a user could type, including far out of sRGB gamut. */
  oklch: fc.tuple(
    unit,
    fc.double({ min: 0, max: 0.4, noNaN: true }),
    fc.double({ min: 0, max: 359.999, noNaN: true }),
  ),
  /** Any in-gamut sRGB colour. */
  srgb: fc.tuple(unit, unit, unit),
};

/** Distance between two RGB triples (max channel difference). */
export const rgbDistance = (a: Rgb, b: Rgb): number =>
  Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
