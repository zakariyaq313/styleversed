import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../color/contrast.ts';
import { COLORS } from '../data/colors.ts';
import { FOCUS_TONES, ROLES } from './roles.ts';

describe('the focus ring', () => {
  it('clears 4.5:1 on every library colour through one of its tones, at any outfit hue', () => {
    for (let hue = 0; hue < 360; hue += 5) {
      const light = [...FOCUS_TONES.light, hue] as const;
      const dark = [...FOCUS_TONES.dark, hue] as const;
      for (const colour of COLORS) {
        const best = Math.max(
          contrastRatio(colour.oklch, light),
          contrastRatio(colour.oklch, dark),
        );
        expect(best, `${colour.id} at hue ${String(hue)}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe('ROLES', () => {
  it('aims every measured role at or above its WCAG floor', () => {
    for (const role of ROLES) {
      if (role.against)
        expect(role.against.target, role.token).toBeGreaterThanOrEqual(role.against.floor);
    }
  });
});
