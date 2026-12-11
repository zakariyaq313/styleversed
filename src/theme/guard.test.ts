import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../color/contrast';
import type { Oklch } from '../color/convert';
import { COLORS } from '../data/colors';
import { blockGuard, solveLightness } from './guard';

const LIGHT_RAISED: Oklch = [0.985, 0, 260];
const DARK_RAISED: Oklch = [0.25, 0, 260];

describe('solveLightness', () => {
  it('finds the lightness nearest the ground that reaches the target, going darker on a light ground', () => {
    const l = solveLightness(0.02, 260, LIGHT_RAISED, 4.5, 'darker');
    const c: Oklch = [l, 0.02, 260];
    expect(contrastRatio(c, LIGHT_RAISED)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio([l + 0.01, 0.02, 260], LIGHT_RAISED)).toBeLessThan(4.5);
  });

  it('goes lighter on a dark ground', () => {
    const l = solveLightness(0.02, 260, DARK_RAISED, 3.1, 'lighter');
    expect(l).toBeGreaterThan(0.25);
    expect(contrastRatio([l, 0.02, 260], DARK_RAISED)).toBeGreaterThanOrEqual(3.1);
  });
});

describe('blockGuard', () => {
  it('leaves a colour that already reaches 3:1 alone', () => {
    expect(blockGuard([0.3, 0.05, 260], LIGHT_RAISED)).toBeNull();
  });

  it('outlines a colour close to its ground, in its own hue, at 3:1 or more', () => {
    for (const ground of [LIGHT_RAISED, DARK_RAISED]) {
      for (const color of COLORS) {
        const guard = blockGuard(color.oklch, ground);
        if (contrastRatio(color.oklch, ground) >= 3) {
          expect(guard, color.id).toBeNull();
        } else {
          expect(guard, color.id).not.toBeNull();
          if (!guard) continue;
          expect(contrastRatio(guard, ground), color.id).toBeGreaterThanOrEqual(3);
          // In its own hue, to the tenth of a degree a token is written with.
          if (color.oklch[1] >= 0.02)
            expect(Math.abs(guard[2] - color.oklch[2])).toBeLessThan(0.06);
        }
      }
    }
  });
});
