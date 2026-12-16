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

/**
 * Different in what you see (D40): the jacket and the trousers, or, without a jacket, the top and
 * the trousers. Under a jacket the shirt is a strip down the middle and the shoes are small, so
 * changing only those reads as the same outfit. A jacket against none always differs. Colour only:
 * a change of cut barely shows (D38). Between two suits only the suit counts.
 */
export function seenApart(a: ResolvedOutfit, b: ResolvedOutfit): boolean {
  if (!a.layer || !b.layer) {
    if (a.layer || b.layer) return true;
    return a.top.color.id !== b.top.color.id || a.bottom.color.id !== b.bottom.color.id;
  }
  if (a.layer.color.id !== b.layer.color.id) return true;
  if (isSuit(a) && isSuit(b)) return false;
  return a.bottom.color.id !== b.bottom.color.id;
}

/** The older, weaker test, for lists that can't vary what you see: two colours, or a strategy. */
const apart = (
  a: ResolvedOutfit,
  aStrategy: StrategyId,
  b: ResolvedOutfit,
  bStrategy: StrategyId,
): boolean => aStrategy !== bStrategy || slotsApart(a, b) >= 2;

/** No jacket colour more than twice among the six (D40). */
const JACKET_REPEATS = 2;
/** Where a list has outfits with and without a jacket, at least this many of each (D40). */
const MIX = 2;
/**
 * How far to look for outfits without a jacket, as a multiple of the scan. Several score terms
 * reward a jacket, so at casual events the first one ranks around 1,200–2,900, past the main scan
 * (D40).
 */
const BARE_SCAN = 5;
/** Enough jacketless outfits to find two that differ. */
const BARE_WANTED = 24;

interface Seen {
  rank: number;
  o: ResolvedOutfit;
  s: StrategyId;
}

/**
 * The ranks for the first screen, ascending (D40): rank 0, then in rank order the outfits that
 * differ from every one taken in what you see, with no jacket colour more than twice and, where
 * the list holds both, at least two outfits with a jacket and two without. A list that can't give
 * that much (your own jacket is fixed, say) relaxes it step by step: first the mix, then the
 * jacket repeats, then the older test (two colours apart or another strategy, D38), and last the
 * lowest ranks not yet taken. Outfits without a jacket may come from further down the list
 * (BARE_SCAN), since the scoring favours a jacket; `bare: false` skips that search when every
 * outfit has one (your own jacket is fixed).
 */
export function diversify(
  list: Pick<RankedList, 'size' | 'outfit'>,
  ctx: EvalContext,
  { count = FIRST_SCREEN, scan = DIVERSITY_SCAN, bare = true } = {},
): number[] {
  const want = Math.min(count, list.size);
  if (want === 0) return [];
  const seen: Seen[] = [];
  for (let r = 0; r < Math.min(scan, list.size); r++) {
    const o = list.outfit(r);
    seen.push({ rank: r, o, s: strategyOf(o, ctx).id });
  }
  // Outfits without a jacket from further down, when the scan found jackets but too few without.
  if (bare && seen.some((x) => x.o.layer) && seen.filter((x) => !x.o.layer).length < MIX) {
    let found = 0;
    for (
      let r = seen.length;
      r < Math.min(scan * BARE_SCAN, list.size) && found < BARE_WANTED;
      r++
    ) {
      const o = list.outfit(r);
      if (o.layer) continue;
      seen.push({ rank: r, o, s: strategyOf(o, ctx).id });
      found++;
    }
  }
  const first = seen[0];
  const taken: Seen[] = first ? [first] : [];
  const bothKinds = seen.some((x) => x.o.layer) && seen.some((x) => !x.o.layer);

  const fits = (
    x: Seen,
    { mix, repeats, seenOnly }: { mix: boolean; repeats: boolean; seenOnly: boolean },
  ) => {
    if (taken.some((t) => t.rank === x.rank)) return false;
    const differs = seenOnly
      ? taken.every((t) => seenApart(x.o, t.o))
      : taken.every((t) => apart(x.o, x.s, t.o, t.s));
    if (!differs) return false;
    if (repeats && x.o.layer) {
      const same = taken.filter((t) => t.o.layer?.color.id === x.o.layer?.color.id).length;
      if (same >= JACKET_REPEATS) return false;
    }
    if (mix && bothKinds) {
      const kind = taken.filter((t) => !t.o.layer === !x.o.layer).length;
      if (kind >= want - MIX) return false;
    }
    return true;
  };
  const passes = [
    { mix: true, repeats: true, seenOnly: true },
    { mix: false, repeats: true, seenOnly: true },
    { mix: false, repeats: false, seenOnly: true },
    { mix: false, repeats: false, seenOnly: false },
  ];
  for (const pass of passes) {
    for (const x of seen) {
      if (taken.length >= want) break;
      if (fits(x, pass)) taken.push(x);
    }
  }
  const ranks = new Set(taken.map((t) => t.rank));
  for (let r = 0; ranks.size < want; r++) ranks.add(r);
  return [...ranks].sort((a, b) => a - b);
}
