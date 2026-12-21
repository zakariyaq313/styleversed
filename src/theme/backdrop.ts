/**
 * The figure's backdrop (D70): the hue opposite the outfit's, moved only as far as it must be for
 * every piece in view to stand clear of it. Nothing here is a taste call per colour: the outfit's
 * colours go in, each candidate backdrop is measured against each of them, and the nearest to the
 * ideal that clears them all wins.
 */
import type { Oklch } from '../color/convert';
import type { SlotRead } from '../engine/rules';
import { deltaEOK } from '../color/gamut';

export interface Piece {
  slot: SlotRead;
  color: Oklch;
  /** Its share of the outfit (SLOTS' areaWeight). */
  area: number;
}

/**
 * How far every piece in view stands from the backdrop, at least, as a distance in OKLab. That is
 * the difference the eye sees, in lightness and colour together: a light grey suit can't be much
 * darker or lighter than a pale backdrop, but it can stand on a coloured one.
 */
export const CLEAR = 0.14;

/** Where the search starts in each mode, before any piece pushes it away. */
const IDEAL = { light: { l: 0.86, c: 0.055 }, dark: { l: 0.8, c: 0.06 } } as const;
/** Pale enough for the dark ink on it in both modes, and quiet enough to stay behind the clothes. */
const LIGHTNESS = [0.7, 0.72, 0.74, 0.76, 0.78, 0.8, 0.82, 0.84, 0.86, 0.88, 0.9, 0.92] as const;
const CHROMA = [0.045, 0.055, 0.06, 0.07, 0.08] as const;
const TURN = [0, 20, -20, 40, -40, 60, -60, 80, -80, 100, -100, 120, -120] as const;
/** What a step away from the ideal costs: hue in turns of 180°, lightness and chroma as they are. */
const COST = { l: 4, c: 14, h: 0.9, drab: 8 } as const;
/** Yellows go muddy when they're darkened, so between these hues a step below this lightness costs more. */
const DRAB = { from: 55, to: 130, below: 0.84 } as const;

/** Grey clothes have a hue too faint to trust, so a warm backdrop is what they lean to. */
const LEAN = { hue: 260, chroma: 0.004 } as const;

const rad = (deg: number) => (deg * Math.PI) / 180;

/** The hue opposite the outfit's area-weighted mean colour. */
export function oppositeHue(pieces: readonly Piece[]): number {
  let x = LEAN.chroma * Math.cos(rad(LEAN.hue));
  let y = LEAN.chroma * Math.sin(rad(LEAN.hue));
  for (const { color, area } of pieces) {
    x += area * color[1] * Math.cos(rad(color[2]));
    y += area * color[1] * Math.sin(rad(color[2]));
  }
  return ((Math.atan2(-y, -x) * 180) / Math.PI + 360) % 360;
}

/** The pieces that touch the backdrop: under a jacket, the top is only seen against the jacket. */
export function inView(pieces: readonly Piece[]): readonly Piece[] {
  return pieces.some((p) => p.slot === 'layer') ? pieces.filter((p) => p.slot !== 'top') : pieces;
}

/** How far the piece nearest to it stands from a backdrop. */
export const clearance = (stage: Oklch, pieces: readonly Piece[]): number =>
  Math.min(...inView(pieces).map((p) => deltaEOK(stage, p.color)));

export function backdrop(
  pieces: readonly Piece[],
  mode: 'light' | 'dark',
  toToken: (c: Oklch) => Oklch,
): Oklch {
  const ideal = IDEAL[mode];
  const hue = oppositeHue(pieces);
  let best: Oklch = toToken([ideal.l, ideal.c, hue]);
  if (clearance(best, pieces) >= CLEAR) return best;
  let cost = Infinity;
  let furthest = clearance(best, pieces);
  for (const l of LIGHTNESS) {
    for (const c of CHROMA) {
      for (const turn of TURN) {
        const candidate = toToken([l, c, (hue + turn + 360) % 360]);
        const clear = clearance(candidate, pieces);
        const price =
          COST.l * Math.abs(l - ideal.l) +
          COST.c * Math.abs(c - ideal.c) +
          (COST.h * Math.abs(turn)) / 180 +
          (candidate[2] > DRAB.from && candidate[2] < DRAB.to
            ? COST.drab * Math.max(0, DRAB.below - l)
            : 0);
        if (clear >= CLEAR ? price < cost : cost === Infinity && clear > furthest) {
          best = candidate;
          furthest = clear;
          if (clear >= CLEAR) cost = price;
        }
      }
    }
  }
  return best;
}
