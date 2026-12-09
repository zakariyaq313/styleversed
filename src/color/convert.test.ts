import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { hexToSrgb, oklabToOklch, oklchToSrgb, srgbToHex, srgbToOklch } from './convert.ts';
import { arbitrary, oracle, rgbDistance } from './oracle.test-helpers.ts';

describe('OKLCH ↔ sRGB', () => {
  it.each([
    ['red', [1, 0, 0]],
    ['green', [0, 1, 0]],
    ['blue', [0, 0, 1]],
    ['mid grey', [0.5, 0.5, 0.5]],
  ] as const)('converts %s to the same OKLCH as colorjs.io', (_name, rgb) => {
    const ours = srgbToOklch(rgb);
    const ref = oracle.srgbToOklch(rgb);
    expect(ours[0]).toBeCloseTo(ref[0], 9);
    expect(ours[1]).toBeCloseTo(ref[1], 9);
    if (ref[1] > 1e-6) expect(ours[2]).toBeCloseTo(ref[2], 6);
  });

  it('gives achromatic colours zero chroma and hue 0', () => {
    const [l, c, h] = srgbToOklch([1, 1, 1]);
    expect(l).toBeCloseTo(1, 9);
    expect(c).toBeLessThan(1e-7);
    expect(h).toBe(0);
  });

  it('snaps near-neutral OKLab to exactly achromatic, as the reference does', () => {
    expect(oklabToOklch([0.5, 5e-6, -5e-6])).toEqual([0.5, 0, 0]);
    expect(oklabToOklch([0.5, 2e-5, 0])[1]).toBeCloseTo(2e-5, 12);
  });

  it('keeps hue in [0, 360)', () => {
    fc.assert(
      fc.property(arbitrary.srgb, (rgb) => {
        const h = srgbToOklch(rgb)[2];
        return h >= 0 && h < 360;
      }),
    );
  });

  it('matches colorjs.io for any OKLCH colour, in or out of gamut', () => {
    fc.assert(
      fc.property(arbitrary.oklch, (oklch) => {
        expect(rgbDistance(oklchToSrgb(oklch), oracle.oklchToSrgb(oklch))).toBeLessThan(1e-9);
      }),
      { numRuns: 2000 },
    );
  });

  it('round-trips sRGB → OKLCH → sRGB', () => {
    fc.assert(
      fc.property(arbitrary.srgb, (rgb) => {
        expect(rgbDistance(oklchToSrgb(srgbToOklch(rgb)), rgb)).toBeLessThan(1e-9);
      }),
      { numRuns: 2000 },
    );
  });
});

describe('hex', () => {
  it('parses #rrggbb, case-insensitively', () => {
    expect(hexToSrgb('#FF8000')).toEqual([1, 128 / 255, 0]);
  });

  it('rejects anything that is not #rrggbb', () => {
    for (const bad of ['', 'ff8000', '#f80', '#ff80000', '#gg8000']) {
      expect(() => hexToSrgb(bad), bad).toThrow();
    }
  });

  it('formats lowercase, rounding and clamping each channel', () => {
    expect(srgbToHex([1, 128 / 255, 0])).toBe('#ff8000');
    expect(srgbToHex([1.2, -0.1, 0.5])).toBe('#ff0080');
  });

  it('round-trips any hex colour', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 0xffffff }), (n) => {
        const hex = `#${n.toString(16).padStart(6, '0')}`;
        return srgbToHex(hexToSrgb(hex)) === hex;
      }),
    );
  });
});
