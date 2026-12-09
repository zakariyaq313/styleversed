import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { Oklch } from './convert.ts';
import { deltaEOK, inSrgbGamut, toSrgbGamut } from './gamut.ts';
import { arbitrary, oracle } from './oracle.test-helpers.ts';

describe('inSrgbGamut', () => {
  it('accepts a displayable colour and rejects a too-vivid one', () => {
    expect(inSrgbGamut([0.5, 0.05, 250])).toBe(true);
    expect(inSrgbGamut([0.7, 0.4, 150])).toBe(false);
  });

  it('allows a tolerance at the boundary', () => {
    const white: Oklch = [1.000001, 0, 0];
    expect(inSrgbGamut(white)).toBe(false);
    expect(inSrgbGamut(white, 1e-4)).toBe(true);
  });
});

describe('deltaEOK', () => {
  it('is zero for identical colours and symmetric', () => {
    const a: Oklch = [0.6, 0.1, 40];
    const b: Oklch = [0.4, 0.05, 220];
    expect(deltaEOK(a, a)).toBe(0);
    expect(deltaEOK(a, b)).toBe(deltaEOK(b, a));
  });

  it('matches colorjs.io', () => {
    fc.assert(
      fc.property(arbitrary.oklch, arbitrary.oklch, (a, b) => {
        expect(deltaEOK(a, b)).toBeCloseTo(oracle.deltaEOK(a, b), 9);
      }),
      { numRuns: 1000 },
    );
  });
});

describe('toSrgbGamut (CSS Color 4 gamut mapping)', () => {
  it('returns an in-gamut colour unchanged', () => {
    const navy: Oklch = [0.29, 0.06, 262];
    expect(toSrgbGamut(navy)).toEqual(navy);
  });

  it('maps lightness ≥ 1 to white and ≤ 0 to black', () => {
    const white = toSrgbGamut([1.2, 0.3, 100]);
    const black = toSrgbGamut([-0.1, 0.3, 100]);
    expect(white[0]).toBeCloseTo(1, 6);
    expect(white[1]).toBeLessThan(1e-6);
    expect(black[0]).toBeCloseTo(0, 6);
    expect(black[1]).toBeLessThan(1e-6);
  });

  it('reduces chroma rather than shifting hue the way naive clipping does', () => {
    const vivid: Oklch = [0.7, 0.4, 150];
    const mapped = toSrgbGamut(vivid);
    expect(mapped[1]).toBeLessThan(vivid[1]);
    expect(Math.abs(mapped[2] - vivid[2])).toBeLessThan(5);
  });

  it('always lands inside the sRGB gamut', () => {
    fc.assert(
      fc.property(arbitrary.oklch, (c) => inSrgbGamut(toSrgbGamut(c), 1e-9)),
      { numRuns: 2000 },
    );
  });

  it('matches colorjs.io toGamut({ method: "css" }) over 10 000 random colours', () => {
    fc.assert(
      fc.property(arbitrary.oklch, (c) => {
        expect(deltaEOK(toSrgbGamut(c), oracle.toSrgbGamut(c))).toBeLessThan(1e-6);
      }),
      { numRuns: 10_000 },
    );
  });
});
