import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { srgbToOklch, type Oklch } from './convert.ts';
import { contrastRatio, relativeLuminance } from './contrast.ts';
import { toSrgbGamut } from './gamut.ts';
import { arbitrary, oracle } from './oracle.test-helpers.ts';

const WHITE: Oklch = [1, 0, 0];
const BLACK: Oklch = [0, 0, 0];

describe('relativeLuminance (WCAG 2.x)', () => {
  it('is 1 for white and 0 for black', () => {
    expect(relativeLuminance([1, 1, 1])).toBeCloseTo(1, 12);
    expect(relativeLuminance([0, 0, 0])).toBe(0);
  });

  it('uses the WCAG channel weights', () => {
    expect(relativeLuminance([1, 0, 0])).toBeCloseTo(0.2126, 12);
    expect(relativeLuminance([0, 1, 0])).toBeCloseTo(0.7152, 12);
    expect(relativeLuminance([0, 0, 1])).toBeCloseTo(0.0722, 12);
  });
});

describe('contrastRatio', () => {
  it('is 21 for white on black and 1 for a colour on itself', () => {
    expect(contrastRatio(WHITE, BLACK)).toBeCloseTo(21, 6);
    expect(contrastRatio([0.5, 0.1, 30], [0.5, 0.1, 30])).toBe(1);
  });

  it('is symmetric', () => {
    fc.assert(
      fc.property(
        arbitrary.oklch,
        arbitrary.oklch,
        (a, b) => contrastRatio(a, b) === contrastRatio(b, a),
      ),
    );
  });

  it('matches colorjs.io WCAG 2.1 contrast for in-gamut colours', () => {
    fc.assert(
      fc.property(arbitrary.srgb, arbitrary.srgb, (a, b) => {
        const ours = contrastRatio(srgbToOklch(a), srgbToOklch(b));
        // colorjs derives Y from its XYZ matrix (0.21264, 0.71517, 0.07219); WCAG rounds to 4 dp.
        expect(Math.abs(ours - oracle.contrast(a, b)) / ours).toBeLessThan(5e-4);
      }),
      { numRuns: 2000 },
    );
  });

  it('measures out-of-gamut colours after gamut mapping them', () => {
    const vivid: Oklch = [0.7, 0.4, 150];
    expect(contrastRatio(vivid, WHITE)).toBeCloseTo(contrastRatio(toSrgbGamut(vivid), WHITE), 12);
  });
});
