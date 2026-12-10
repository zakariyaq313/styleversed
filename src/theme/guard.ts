/**
 * The block outline guard (CLAUDE.md §8.2 step 3): a colour block under 3:1 against its ground gets
 * an outline in its own hue, with lightness solved to reach 3.1:1, so no block disappears into the
 * page (SC 1.4.11). Pure; deriveTheme solves every role with the same solver.
 */
import { contrastRatio } from '../color/contrast';
import type { Oklch } from '../color/convert';
import { toSrgbGamut } from '../color/gamut';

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

const round = (n: number, places: number) => Number(n.toFixed(places));

/**
 * A colour as written to CSS: gamut-mapped, then L and C rounded to three places and H to one. The
 * theme measures every token in this form, so the contrast tested is the contrast drawn.
 */
export function token(color: Oklch): Oklch {
  const [l, c, h] = toSrgbGamut(color);
  return [round(l, 3), round(c, 3), round(h, 1)];
}

const ROUNDING_STEP = 0.001;

/**
 * The colour, at fixed chroma and hue, nearest the grounds that reaches `target` against every one
 * of them, as a token. If rounding lost a hair of contrast, it steps on until the token reaches it.
 */
export function solveOn(
  chroma: number,
  hue: number,
  grounds: readonly Oklch[],
  target: number,
  direction: 'lighter' | 'darker',
): Oklch {
  const ls = grounds.map((g) => solveLightness(chroma, hue, g, target, direction));
  let l = direction === 'darker' ? Math.min(...ls) : Math.max(...ls);
  let out = token([l, chroma, hue]);
  const step = direction === 'darker' ? -ROUNDING_STEP : ROUNDING_STEP;
  while (grounds.some((g) => contrastRatio(out, g) < target) && l + step >= 0 && l + step <= 1) {
    l += step;
    out = token([l, chroma, hue]);
  }
  return out;
}

export const GUARD_MIN = 3;
const GUARD_TARGET = 3.1;

/**
 * The outline for a block under 3:1 against any of its grounds, or null when it needs none. The
 * grounds are all light or all dark (the page's two surfaces, or the figure panel).
 */
export function blockGuard(color: Oklch, ...grounds: readonly Oklch[]): Oklch | null {
  if (grounds.every((g) => contrastRatio(color, g) >= GUARD_MIN)) return null;
  const chroma = Math.max(0.02, Math.min(color[1], 0.06));
  // On a light ground the outline goes darker; on a dark ground, lighter.
  const direction = (grounds[0]?.[0] ?? 1) > 0.5 ? 'darker' : 'lighter';
  return solveOn(chroma, color[2], grounds, GUARD_TARGET, direction);
}
