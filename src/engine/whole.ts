/**
 * Whole outfit (CLAUDE.md §7.11): nothing is chosen, and the full space is tens of millions of
 * outfits, so the list is seeded. Each canon pair that can hold at the event gives one seed: its
 * two pieces, pinned, as the most usual pieces for the event (closest formality, then the most
 * common colour, then catalogue order). Each seed is ranked, and the lists are merged by score
 * and the fixed tie-break. An event adds the clothes it leans towards most, in any colour (D58):
 * the classic pairs alone never include a T-shirt with joggers. An outfit outside the seeds is
 * still reachable by swapping any piece.
 */
import { COLORS, type ColorId } from '../data/colors';
import { GARMENTS, coveredSlots } from '../data/garments';
import type { Lean } from '../data/eventLeans';
import { OCCASIONS, windowAt } from '../data/occasions';
import { rankAll, slotCandidates, type RankedList, type SlotChoice } from './enumerate';
import { leanOf } from './events';
import { GATES } from './gates';
import { lookOf, approachFit, approachOf, belongs, lookLean, tooBlack } from './looks';
import { pieceRange, rangeGap, type ContrastBand } from './metrics';
import { prefsOf, suggestable } from './prefs';
import { compareRanked } from './rank';
import type { Piece, ResolvedOutfit } from './resolve';
import { ALL_SLOTS, matches, optionsOf, type EvalContext, type SlotRead } from './rules';
import { CANON, type CanonPair, type Scored } from './score';
import { weatherLean, weatherOf } from './weather';

export interface Seed {
  /** The canon pairs it seeds (two pairs can pick the same pieces); none for an event's or the
   * fallback seed. */
  pairIds: string[];
  chosen: Partial<Record<SlotRead, SlotChoice>>;
}

const GARMENT_ORDER = new Map(GARMENTS.map((g, i) => [g.id, i]));
const COLOR_ORDER = new Map(COLORS.map((c, i) => [c.id as string, i]));
const OUTSIDE = GATES.find((g) => g.id === 'outside-event');
const isSuit = (p: Piece | null): boolean => !!p && coveredSlots(p.garment).includes('bottom');

/**
 * The pieces a free slot may hold at the event and with the preferences (rankAll's own filters).
 * A seed's pieces are pinned, so they must be suggestable here: pinned, rankAll keeps them.
 */
function fitting(slot: SlotRead, ctx: EvalContext): Piece[] {
  return slotCandidates(slot, undefined).filter(
    (p) =>
      (!OUTSIDE?.perPiece || OUTSIDE.perPiece.value(p, ctx) === 0) &&
      suggestable(slot, undefined, p, ctx),
  );
}

/** How far from leading at the event and from what the visitor asked for; 0 without either. */
const LEAN_STEPS: Readonly<Record<Lean, number>> = {
  leads: 0,
  in: 1,
  neutral: 2,
  out: 3,
  never: 4,
  outside: 4,
};
const WEATHER_STEPS = { suits: 0, fine: 1, soft: 2, strong: 3, never: 4 } as const;
const LOOK_STEPS = { wears: 0, neither: 1, avoids: 3 } as const;
const leanSteps = (p: Piece, ctx: EvalContext): number =>
  LEAN_STEPS[leanOf(p, ctx) ?? 'leads'] +
  LOOK_STEPS[lookLean(p, ctx) ?? 'wears'] +
  WEATHER_STEPS[weatherLean(p, ctx) ?? 'suits'] +
  (approachOf(ctx) === 'earthy' && approachFit(p, ctx) !== 'answers' ? 1 : 0);

/**
 * How usual a piece is for the event: its formality distance from the target and its lean, then
 * commonness.
 */
function usual(p: Piece, ctx: EvalContext): [number, number, number] {
  const { target } = OCCASIONS[ctx.occasion];
  const r = pieceRange(p);
  const gap = target === null ? 0 : Math.max(0, r.min - target, target - r.max);
  const common = p.garment.colors.indexOf(p.color.id as ColorId);
  const rank = common < 0 ? p.garment.colors.length + 1 : common;
  return [
    gap + leanSteps(p, ctx),
    rank,
    (GARMENT_ORDER.get(p.garment.id) ?? 0) * 100 + (COLOR_ORDER.get(p.color.id) ?? 0),
  ];
}

const outfitOf = (
  pieces: Partial<Record<SlotRead, Piece | null>>,
  fill: Record<SlotRead, Piece>,
): ResolvedOutfit => {
  const layer = pieces.layer === undefined ? null : pieces.layer;
  const bottom =
    isSuit(layer) && layer ? { ...layer, slot: 'bottom' } : (pieces.bottom ?? fill.bottom);
  return {
    layer,
    top: pieces.top ?? fill.top,
    bottom,
    footwear: pieces.footwear ?? fill.footwear,
    key: '',
  };
};

/** Can the pair hold with these seed pieces, for some choice of the other slots it reads and some level? */
function canHold(
  pair: CanonPair,
  seed: Partial<Record<SlotRead, Piece>>,
  others: SlotRead[],
  cands: Record<SlotRead, Piece[]>,
  fill: Record<SlotRead, Piece>,
  ctx: EvalContext,
): boolean {
  const [lo, hi] = windowAt(ctx.occasion, ctx.event);
  const tryWith = (pieces: Partial<Record<SlotRead, Piece | null>>, i: number): boolean => {
    if (i === others.length) {
      const o = outfitOf(pieces, fill);
      for (let level = lo; level <= hi; level++) {
        if (pair.test(o, { ctx, level, nudged: level })) return true;
      }
      return false;
    }
    const slot = others[i] ?? 'top';
    if (slot === 'bottom' && isSuit(pieces.layer ?? null)) return tryWith(pieces, i + 1);
    return cands[slot].some((p) => tryWith({ ...pieces, [slot]: p }, i + 1));
  };
  return tryWith(seed, 0);
}

/**
 * The quick test above allows any level in the event's window; the outfit's real level comes from
 * all its pieces. So a seed is kept only if the pair holds in its list, looked for in the first
 * ranks: the canon bonus puts outfits that hold it near the top.
 */
const HOLD_SCAN = 200;
function holdsNearTop(list: RankedList, pair: CanonPair, ctx: EvalContext): boolean {
  for (let r = 0; r < Math.min(list.size, HOLD_SCAN); r++)
    if (pair.holds(list.outfit(r), ctx)) return true;
  return false;
}

/**
 * The clothes the event (or the visitor's look) leans towards most, in any colour: one seed per leading top, each with the
 * garment that leads each other slot (a suit, where the event leads with one). Every jacket the
 * event allows can join them, so there the shoes come in their usual colour to keep the list small.
 */
function leadSeeds(
  cands: Record<SlotRead, Piece[]>,
  ctx: EvalContext,
  alone: boolean,
): Seed['chosen'][] {
  // Black is the usual colour of most leather shoes, but too formal for a casual event (D10), and
  // not every look's.
  const { target } = OCCASIONS[ctx.occasion];
  const casual = target !== null && target <= 3;
  const dressy = (p: Piece): number =>
    p.slot === 'footwear' && ((casual && p.color.id === 'black') || tooBlack(p, ctx)) ? 1 : 0;
  // Between shoes that suit the event equally, the look's own come first.
  const weathered = (p: Piece): number => WEATHER_STEPS[weatherLean(p, ctx) ?? 'suits'];
  const unlooked = (p: Piece): number =>
    p.slot === 'footwear' && lookLean(p, ctx) === 'neither' ? 1 : 0;
  const garments = (slot: SlotRead): Piece[] => {
    const first = new Map(
      [...cands[slot]]
        .sort((a, b) => {
          const ka = usual(a, ctx);
          const kb = usual(b, ctx);
          return kb[0] - ka[0] || dressy(b) - dressy(a) || kb[1] - ka[1];
        })
        .map((p) => [p.garment.id, p] as const),
    );
    return [...first.values()].sort((a, b) => {
      const ka = usual(a, ctx);
      const kb = usual(b, ctx);
      return (
        ka[0] - kb[0] || unlooked(a) - unlooked(b) || weathered(a) - weathered(b) || ka[2] - kb[2]
      );
    });
  };
  const leads = (p: Piece): boolean => leanOf(p, ctx) === 'leads';
  const any = (p: Piece) => ({ garmentId: p.garment.id });
  const suit = garments('layer').find((p) => isSuit(p) && leads(p));
  // What the look wears, as long as the event doesn't lean away from it.
  const looked = (slot: SlotRead): Piece[] =>
    garments(slot).filter((p) => {
      const lean = leanOf(p, ctx);
      return lookLean(p, ctx) === 'wears' && lean !== 'out' && lean !== 'never';
    });
  const worn = looked('top');
  const usualTops = worn.length ? worn : garments('top').filter(leads);
  // The weather adds the tops made for it (a sweater in the cold), within the look.
  const tops = garments('top').filter((p) => {
    const lean = leanOf(p, ctx);
    const suits = weatherLean(p, ctx) === 'suits' && (lookLean(p, ctx) ?? 'wears') === 'wears';
    return usualTops.includes(p) || (suits && lean !== 'out' && lean !== 'never');
  });
  const [bottom] = garments('bottom');
  // Without a classic pair to add variety, a look or the weather brings a second kind of trousers.
  const others = lookOf(ctx) === 'any' ? garments('bottom') : looked('bottom');
  const second = alone ? others.find((p) => p.garment.id !== bottom?.garment.id) : null;
  const bottoms = [bottom, second].filter((p) => !!p);
  return tops.flatMap((top): Seed['chosen'][] => {
    const shoe = garments('footwear').find((f) => rangeGap(pieceRange(f), pieceRange(top)) === 0);
    if (!shoe || !bottoms.length) return [];
    if (suit) return [{ layer: any(suit), top: any(top), footwear: any(shoe) }];
    const usualShoe = { ...any(shoe), colorId: shoe.color.id as ColorId };
    return bottoms.map((b) => ({ top: any(top), bottom: any(b), footwear: usualShoe }));
  });
}

const cache = new Map<string, { seed: Seed; list: RankedList }[]>();

function seedLists(ctx: EvalContext): { seed: Seed; list: RankedList }[] {
  const options = optionsOf(ctx);
  const prefs = prefsOf(ctx);
  const key = [
    ctx.occasion,
    ctx.event ?? 'none',
    ctx.time ?? 'any',
    options.shoeSchool,
    String(options.temperatureMatched),
    prefs.jacket,
    prefs.look,
    prefs.colour,
    prefs.weather,
    [...prefs.avoid].sort().join(','),
  ].join('|');
  const hit = cache.get(key);
  if (hit) return hit;
  const cands = Object.fromEntries(ALL_SLOTS.map((s) => [s, fitting(s, ctx)])) as Record<
    SlotRead,
    Piece[]
  >;
  const fill = Object.fromEntries(
    ALL_SLOTS.map((s) => [s, cands[s][0] ?? slotCandidates(s, undefined)[0]]),
  ) as Record<SlotRead, Piece>;
  const out: { seed: Seed; list: RankedList }[] = [];
  const [lo, hi] = windowAt(ctx.occasion, ctx.event);
  for (const pair of CANON) {
    // A pair defined piece by piece holds only at its level, and only with pieces that meet it.
    const every = pair.everyPiece;
    if (every && (every.level < lo || every.level > hi)) continue;
    // One defined by named garments (the high-low whitelist) holds only with those garments. And a
    // pair counts only with pieces that belong at the event, which spares most of the search.
    const refs = pair.allOf?.flat();
    const meets = (slot: SlotRead, p: Piece): boolean =>
      (!pair.reads.includes(slot) || belongs(p, ctx)) &&
      (!every || every.pieces[slot](p, ctx)) &&
      (!refs || refs.some((ref) => matches(ref, [p])));
    const pieces = Object.fromEntries(
      ALL_SLOTS.map((slot) => [slot, cands[slot].filter((p) => meets(slot, p))]),
    ) as Record<SlotRead, Piece[]>;
    const slots = ALL_SLOTS.filter((s) => pair.reads.includes(s));
    const [a, b] = slots;
    if (!a || !b) continue;
    const others = slots.slice(2);
    const pairs = pieces[a]
      .flatMap((pa) =>
        pieces[b].map((pb) => {
          // The pieces should suit each other too (R7): their own formality gap counts.
          const ka = usual(pa, ctx);
          ka[0] += rangeGap(pieceRange(pa), pieceRange(pb));
          return { pa, pb, ka, kb: usual(pb, ctx) };
        }),
      )
      .filter(({ pa, pb }) => !(b === 'bottom' && isSuit(pa)) || pb === pieces.bottom[0])
      .sort((x, y) => {
        for (let i = 0; i < 3; i++) {
          const d = (x.ka[i] ?? 0) + (x.kb[i] ?? 0) - (y.ka[i] ?? 0) - (y.kb[i] ?? 0);
          if (d !== 0) return d;
        }
        return x.ka[2] - y.ka[2];
      });
    for (const { pa, pb } of pairs) {
      const suitPair = b === 'bottom' && isSuit(pa);
      const seedPieces: Partial<Record<SlotRead, Piece>> = suitPair
        ? { [a]: pa }
        : { [a]: pa, [b]: pb };
      if (!canHold(pair, seedPieces, others, pieces, fill, ctx)) continue;
      const chosen: Seed['chosen'] = {};
      for (const [slot, p] of Object.entries(seedPieces) as [SlotRead, Piece][]) {
        chosen[slot] = { garmentId: p.garment.id, colorId: p.color.id as ColorId };
      }
      // The same pieces as an earlier seed: that seed carries this pair too, if it holds there.
      const same = out.find((x) => JSON.stringify(x.seed.chosen) === JSON.stringify(chosen));
      if (same) {
        if (!holdsNearTop(same.list, pair, ctx)) continue;
        same.seed.pairIds.push(pair.id);
        break;
      }
      const list = rankAll({ chosen, ctx });
      if (holdsNearTop(list, pair, ctx)) {
        out.push({ seed: { pairIds: [pair.id], chosen }, list });
        break;
      }
    }
  }
  for (const chosen of leadSeeds(
    cands,
    ctx,
    !out.length && (lookOf(ctx) !== 'any' || weatherOf(ctx) !== 'any'),
  )) {
    const list = rankAll({ chosen, ctx });
    if (list.size > 0) out.push({ seed: { pairIds: [], chosen }, list });
  }
  // Strong preferences can rule out every canon pair (no neutrals, no jacket) while outfits still
  // fit. Then the most usual top that leaves any outfit seeds the list alone, so the list is
  // empty only when nothing fits.
  if (!out.length) {
    const tops = [...cands.top].sort((x, y) => {
      const kx = usual(x, ctx);
      const ky = usual(y, ctx);
      return kx[0] - ky[0] || kx[1] - ky[1] || kx[2] - ky[2];
    });
    for (const top of tops) {
      const chosen: Seed['chosen'] = {
        top: { garmentId: top.garment.id, colorId: top.color.id as ColorId },
      };
      const list = rankAll({ chosen, ctx });
      if (list.size > 0) {
        out.push({ seed: { pairIds: [], chosen }, list });
        break;
      }
    }
  }
  cache.set(key, out);
  return out;
}

/** The seeds for an event: at most one per canon pair, and no two with the same pieces. */
export const seedsFor = (ctx: EvalContext): Seed[] => seedLists(ctx).map((s) => s.seed);

/** One choice that meets both, or null: a garment in any colour meets the same garment in one. */
function bothOf(a: SlotChoice | undefined, b: SlotChoice): SlotChoice | null {
  if (!a) return b;
  if (a === 'none' || b === 'none') return a === b ? a : null;
  if (a.garmentId !== b.garmentId) return null;
  if (a.colorId && b.colorId && a.colorId !== b.colorId) return null;
  return a.colorId ? a : b;
}

/** Pins for every slot, or null when two seeds pin a slot differently (or a suit meets a bottom). */
function unionOf(seeds: readonly Seed[]): Seed['chosen'] | null {
  const chosen: Seed['chosen'] = {};
  for (const seed of seeds) {
    for (const [slot, choice] of Object.entries(seed.chosen) as [SlotRead, SlotChoice][]) {
      const both = bothOf(chosen[slot], choice);
      if (!both) return null;
      chosen[slot] = both;
    }
  }
  const layer = chosen.layer;
  const suit = layer && layer !== 'none' && GARMENTS.find((g) => g.id === layer.garmentId);
  return suit && coveredSlots(suit).includes('bottom') && chosen.bottom ? null : chosen;
}

/** Does the outfit carry every pin of the seed? */
const carries = (o: ResolvedOutfit, seed: Seed): boolean =>
  (Object.entries(seed.chosen) as [SlotRead, SlotChoice][]).every(([slot, c]) => {
    const p = o[slot];
    return (
      c !== 'none' &&
      !!p &&
      p.garment.id === c.garmentId &&
      (!c.colorId || p.color.id === c.colorId)
    );
  });

/**
 * The whole-outfit list: the seed lists merged by score and tie-break, each outfit once (in the
 * first seed that carries it). Merged lazily, as ranks are read; the size comes from
 * inclusion–exclusion over the seeds, since the outfits two seeds share are one small ranking
 * with both seeds' pins.
 */
export function rankWhole(ctx: EvalContext): RankedList {
  /** Each head sits on the next outfit its seed owns, resolved; null when its list is done. */
  const heads = seedLists(ctx).map(({ seed, list }) => ({
    seed,
    list,
    rank: -1,
    outfit: null as ResolvedOutfit | null,
  }));
  type Head = (typeof heads)[number];

  let size: number | null = null;
  const sizeOf = (): number => {
    if (size !== null) return size;
    let total = 0;
    for (let mask = 1; mask < 1 << heads.length; mask++) {
      const group = heads.filter((_, i) => mask & (1 << i));
      const [only] = group;
      if (!only) continue;
      let n = only.list.size;
      if (group.length > 1) {
        const chosen = unionOf(group.map((h) => h.seed));
        n = chosen ? rankAll({ chosen, ctx }).size : 0;
      }
      total += group.length % 2 ? n : -n;
    }
    size = total;
    return total;
  };

  const advance = (h: Head): void => {
    const earlier = heads.slice(0, heads.indexOf(h)).map((x) => x.seed);
    for (let r = h.rank + 1; r < h.list.size; r++) {
      const o = h.list.outfit(r);
      if (!earlier.some((seed) => carries(o, seed))) {
        h.rank = r;
        h.outfit = o;
        return;
      }
    }
    h.rank = h.list.size;
    h.outfit = null;
  };
  heads.forEach(advance);

  const merged: { list: RankedList; rank: number }[] = [];
  /** Merge on until `rank` exists; false past the end. */
  const reach = (rank: number): boolean => {
    while (merged.length <= rank) {
      let best: { h: Head; scored: Scored } | null = null;
      for (const h of heads) {
        if (!h.outfit) continue;
        const scored = { outfit: h.outfit, score: h.list.score(h.rank), terms: [], canon: [] };
        if (!best || compareRanked(scored, best.scored) < 0) best = { h, scored };
      }
      if (!best) return false;
      merged.push({ list: best.h.list, rank: best.h.rank });
      advance(best.h);
    }
    return true;
  };
  const src = (rank: number): [RankedList, number] => {
    const at = Number.isInteger(rank) && rank >= 0 && reach(rank) ? merged[rank] : undefined;
    if (!at) throw new RangeError(`No outfit at rank ${String(rank)}.`);
    return [at.list, at.rank];
  };
  return {
    get size() {
      return sizeOf();
    },
    score(rank) {
      const [l, r] = src(rank);
      return l.score(r);
    },
    band(rank) {
      const [l, r] = src(rank);
      return l.band(r);
    },
    nextInBand(b: ContrastBand, from) {
      if (from !== 0 && from !== sizeOf()) src(from);
      for (let r = from; reach(r); r++) if (this.band(r) === b) return r;
      return null;
    },
    outfit(rank) {
      const [l, r] = src(rank);
      return l.outfit(r);
    },
    at(rank) {
      const [l, r] = src(rank);
      return { ...l.at(r), rank };
    },
  };
}
