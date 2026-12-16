import type { RankedList } from './enumerate';
import type { ResolvedOutfit } from './resolve';
import type { EvalContext } from './rules';
import { strategyOf, type StrategyId } from './strategies';

/** The first screen: the top pick and five alternatives (CLAUDE.md §7.5). */
export const FIRST_SCREEN = 6;
/**
 * How far down the list to look for alternatives that differ. Past it the first screen fills
 * by rank: a list whose first 2,000 outfits are near-duplicates has nothing more varied
 * worth the scan, and See all still reaches every rank.
 */
export const DIVERSITY_SCAN = 2000;

const SLOT_KEYS = ['layer', 'top', 'bottom', 'footwear'] as const;

const isSuit = (o: ResolvedOutfit): boolean => o.layer?.garment.id === o.bottom.garment.id;

/**
 * The slots whose colour differs; a missing layer differs from any layer. A change of cut in the
 * same colour (chinos for linen trousers, a loafer for a lace-up) doesn't count: it barely shows,
 * and the alternatives are meant as different colour stories (D38). A suit is one row in the
 * editor, so between two suits only the layer counts.
 */
export function slotsApart(a: ResolvedOutfit, b: ResolvedOutfit): number {
  let n = 0;
  for (const slot of SLOT_KEYS) {
    if (slot === 'bottom' && isSuit(a) && isSuit(b)) continue;
    const pa = a[slot];
    const pb = b[slot];
    if ((pa?.color.id ?? null) !== (pb?.color.id ?? null)) n++;
  }
  return n;
}

/** Different enough to show beside each other: two colours apart, or another strategy. */
export const distinct = (
  a: ResolvedOutfit,
  aStrategy: StrategyId,
  b: ResolvedOutfit,
  bStrategy: StrategyId,
): boolean => aStrategy !== bStrategy || slotsApart(a, b) >= 2;

/**
 * The ranks for the first screen, ascending: rank 0, then in rank order each outfit distinct
 * from every one already taken; if fewer than `count` qualify within `scan` ranks, the lowest
 * ranks not yet taken fill the rest.
 */
export function diversify(
  list: Pick<RankedList, 'size' | 'outfit'>,
  ctx: EvalContext,
  { count = FIRST_SCREEN, scan = DIVERSITY_SCAN } = {},
): number[] {
  const want = Math.min(count, list.size);
  const taken: { rank: number; o: ResolvedOutfit; s: StrategyId }[] = [];
  for (let r = 0; r < Math.min(scan, list.size) && taken.length < want; r++) {
    const o = list.outfit(r);
    const s = strategyOf(o, ctx);
    if (taken.every((t) => distinct(o, s.id, t.o, t.s))) taken.push({ rank: r, o, s: s.id });
  }
  const ranks = new Set(taken.map((t) => t.rank));
  for (let r = 0; ranks.size < want; r++) ranks.add(r);
  return [...ranks].sort((a, b) => a - b);
}
