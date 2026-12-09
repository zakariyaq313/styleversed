/**
 * The ranking order (styling-rules.md, "Ranking"): score, then a fixed, visible tie-break.
 * Never a hash, so the same input always gives the same order. Pure; no React.
 */
import { COLORS } from '../data/colors';
import { GARMENTS } from '../data/garments';
import { garmentPieces, isRare, isTonal, lightness } from './metrics';
import type { ResolvedOutfit } from './resolve';
import type { Scored } from './score';

/** Scores closer than this are equal (sums of fractions aren't exact in floating point). */
const SCORE_EPSILON = 1e-9;

const GARMENT_ORDER = new Map(GARMENTS.map((g, i) => [g.id, i]));
const COLOR_ORDER = new Map(COLORS.map((c, i) => [c.id as string, i]));

/** Garments in slot order, then colours in slot order; an empty layer sorts first. */
function libraryOrder(o: ResolvedOutfit): number[] {
  const slots = [o.layer, o.top, o.bottom, o.footwear];
  return [
    ...slots.map((p) => (p ? (GARMENT_ORDER.get(p.garment.id) ?? 0) : -1)),
    ...slots.map((p) => (p ? (COLOR_ORDER.get(p.color.id) ?? 0) : -1)),
  ];
}

const rareCount = (o: ResolvedOutfit): number => garmentPieces(o).filter(isRare).length;

/**
 * Tie-break: non-tonal before tonal (D9), darker shoe first, fewer rare colours, then library
 * order. Returns 0 only for the same outfit.
 */
export function tieBreak(a: ResolvedOutfit, b: ResolvedOutfit): number {
  const steps = [
    Number(isTonal(a)) - Number(isTonal(b)),
    lightness(a.footwear.color) - lightness(b.footwear.color),
    rareCount(a) - rareCount(b),
  ];
  const decided = steps.find((d) => d !== 0);
  if (decided !== undefined) return decided;
  const ka = libraryOrder(a);
  const kb = libraryOrder(b);
  const i = ka.findIndex((x, j) => x !== kb[j]);
  return i < 0 ? 0 : (ka[i] ?? 0) - (kb[i] ?? 0);
}

/** Sort comparator: higher score first, then the tie-break. */
export function compareRanked(a: Scored, b: Scored): number {
  const d = b.score - a.score;
  return Math.abs(d) > SCORE_EPSILON ? d : tieBreak(a.outfit, b.outfit);
}
