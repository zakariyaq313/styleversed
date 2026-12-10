/**
 * The block outline guard (CLAUDE.md §8.2 step 3): a colour block under 3:1 against its ground gets
 * an outline in its own hue, with lightness solved to reach 3.1:1, so no block disappears into the
 * page (SC 1.4.11). Pure; deriveTheme builds on the same solver.
 */
import { contrastRatio } from '../color/contrast';
import type { Oklch } from '../color/convert';

/**
 * Binary search on lightness, at fixed chroma and hue, for the lightness nearest the ground that
 * still reaches `target` against it. Contrast is measured on the gamut-mapped colour.
 */
export function solveLightness(
  chroma: number,
  hue: number,
  ground: Oklch,
  target: number,
  direction: 'lighter' | 'darker',
): number {
  const lighter = direction === 'lighter';
  let lo = lighter ? ground[0] : 0;
  let hi = lighter ? 1 : ground[0];
  let best = lighter ? 1 : 0;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const ok = contrastRatio([mid, chroma, hue], ground) >= target;
    if (lighter) {
      if (ok) [best, hi] = [mid, mid];
      else lo = mid;
    } else if (ok) [best, lo] = [mid, mid];
    else hi = mid;
  }
  return best;
}

export const GUARD_MIN = 3;
const GUARD_TARGET = 3.1;

/** The outline for a block under 3:1 against its ground, or null when it needs none. */
export function blockGuard(color: Oklch, ground: Oklch): Oklch | null {
  if (contrastRatio(color, ground) >= GUARD_MIN) return null;
  const chroma = Math.max(0.02, Math.min(color[1], 0.06));
  // On a light ground the outline goes darker; on a dark ground, lighter.
  const direction = ground[0] > 0.5 ? 'darker' : 'lighter';
  return [solveLightness(chroma, color[2], ground, GUARD_TARGET, direction), chroma, color[2]];
}
