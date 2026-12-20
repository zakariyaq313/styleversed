import type { RankedList } from './enumerate';
import { tailored, welcomesJackets, welcomesNone } from './events';
import { jacketsShown } from './looks';
import type { ResolvedOutfit } from './resolve';
import type { EvalContext } from './rules';
import { strategyOf, type StrategyId } from './strategies';
import { weatherOf } from './weather';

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

/** No jacket colour, or without a jacket no trouser colour, more than twice among the six (D40). */
const REPEATS = 2;
/** The big piece the eye goes to: the jacket, else the trousers. */
const bigColour = (o: ResolvedOutfit): string => (o.layer ?? o.bottom).color.id;
/** At least this many outfits with a jacket and this many without, where both are welcome (D40). */
const MIX = 2;
/**
 * How far to look for the kind of outfit the scan has too few of, as a multiple of it. Several
 * score terms reward a jacket, so the first outfit without one can rank past the main scan (D40).
 */
const DEEP_SCAN = 5;
/** Enough of them to find a few that differ. */
const DEEP_WANTED = 24;

/** A kind of outfit, and how many of it the first screen shows. */
interface Mix {
  kind: (o: ResolvedOutfit) => boolean;
  least: number;
  most: number;
}

/**
 * Two with a jacket and two without, where the event and the weather welcome both (D40, D61); and the event's own share
 * of tailored jackets (D41).
 */
function mixesFor(ctx: EvalContext, want: number): Mix[] {
  const layered: Mix = {
    kind: (o) => !!o.layer,
    least: welcomesJackets(ctx) && weatherOf(ctx) !== 'hot' ? MIX : 0,
    most: welcomesNone(ctx) && weatherOf(ctx) !== 'cold' ? want - MIX : want,
  };
  const shown = jacketsShown(ctx);
  return shown ? [layered, { kind: tailored, least: shown[0], most: shown[1] }] : [layered];
}

interface Seen {
  rank: number;
  o: ResolvedOutfit;
  s: StrategyId;
}

/**
 * The ranks for the first screen, ascending (D40): rank 0, then in rank order the outfits that
 * differ from every one taken in what you see, with no jacket colour (or, without a jacket, trouser
 * colour) more than twice and, where the list holds both kinds, the mix of jackets the event asks
 * for (mixesFor). A list that can't give that much (your own jacket is fixed, say) relaxes it step
 * by step: first the mix, then the repeats, then the older test (two colours apart or another
 * strategy, D38), and last the lowest ranks not yet taken. The kind the scan has too few of may come from further down the list
 * (DEEP_SCAN); `deep: false` skips that search when every outfit is of one kind (your own jacket is
 * fixed).
 */
export function diversify(
  list: Pick<RankedList, 'size' | 'outfit'>,
  ctx: EvalContext,
  { count = FIRST_SCREEN, scan = DIVERSITY_SCAN, deep = true } = {},
): number[] {
  const want = Math.min(count, list.size);
  if (want === 0) return [];
  const seen: Seen[] = [];
  for (let r = 0; r < Math.min(scan, list.size); r++) {
    const o = list.outfit(r);
    seen.push({ rank: r, o, s: strategyOf(o, ctx).id });
  }
  const mixes = mixesFor(ctx, want);
  const scanned = seen.length;
  for (const mix of deep ? mixes : []) {
    const kinds = seen.filter((x) => mix.kind(x.o)).length;
    const fewOfKind = kinds < mix.least;
    if (!fewOfKind && seen.length - kinds >= want - mix.most) continue;
    let found = 0;
    for (let r = scanned; r < Math.min(scan * DEEP_SCAN, list.size) && found < DEEP_WANTED; r++) {
      const o = list.outfit(r);
      if (mix.kind(o) !== fewOfKind || seen.some((x) => x.rank === r)) continue;
      seen.push({ rank: r, o, s: strategyOf(o, ctx).id });
      found++;
    }
  }
  const first = seen[0];
  const taken: Seen[] = first ? [first] : [];
  // A list of one kind only (your own jacket is fixed, say) has nothing to mix.
  const holds = mixes.filter(
    ({ kind }) => seen.some((x) => kind(x.o)) && seen.some((x) => !kind(x.o)),
  );

  const fits = (
    x: Seen,
    { mixed, repeats, seenOnly }: { mixed: boolean; repeats: boolean; seenOnly: boolean },
  ) => {
    if (taken.some((t) => t.rank === x.rank)) return false;
    const differs = seenOnly
      ? taken.every((t) => seenApart(x.o, t.o))
      : taken.every((t) => apart(x.o, x.s, t.o, t.s));
    if (!differs) return false;
    if (repeats) {
      const same = taken.filter(
        (t) => !t.o.layer === !x.o.layer && bigColour(t.o) === bigColour(x.o),
      ).length;
      if (same >= REPEATS) return false;
    }
    return (
      !mixed ||
      holds.every(({ kind, least, most }) => {
        const is = kind(x.o);
        const same = taken.filter((t) => kind(t.o) === is).length;
        return same < (is ? most : want - least);
      })
    );
  };
  const passes = [
    { mixed: true, repeats: true, seenOnly: true },
    { mixed: false, repeats: true, seenOnly: true },
    { mixed: false, repeats: false, seenOnly: true },
    { mixed: false, repeats: false, seenOnly: false },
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
