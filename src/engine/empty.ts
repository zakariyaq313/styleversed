import {
  isSuitGarment,
  rankAll,
  slotCandidates,
  type RankRequest,
  type SlotChoice,
} from './enumerate';
import { GATES, failedGates } from './gates';
import { prefsOf, type Prefs } from './prefs';
import { resolve, type Piece, type PieceIds } from './resolve';
import { ALL_SLOTS, type EvalContext, type Rule, type SlotRead } from './rules';
import { rankWhole } from './whole';
import type { ShopperFamily } from '../data/colors';

/** At most this many combinations are tried for the gate count, spread evenly over the space. */
export const EMPTY_SAMPLE = 100_000;

/** Formality is reported on step 3 (conflicts); an empty result names the gate beyond it. */
const FORMALITY_GATES: readonly string[] = ['formality-gap', 'outside-event'];

export interface EmptyReason {
  /** The gate that removed the most combinations, and the share of them it removed. */
  gate: { id: string; ref: string; share: number } | null;
  /** The one choice to loosen that brings back the most outfits, and how many. */
  release: { slot: SlotRead; what: 'colour' | 'piece'; restores: number } | null;
  /** The one preference to release that brings back the most outfits, and how many. */
  pref: PrefRelease | null;
}

export type PrefRelease =
  { what: 'jacket'; restores: number } | { what: 'avoid'; family: ShopperFamily; restores: number };

/**
 * Each preference released on its own (the jacket back to either, one avoided family allowed),
 * sized by `count`; the one that restores the most, the jacket first on a tie. Null when none does.
 */
function bestPref(ctx: EvalContext, count: (c: EvalContext) => number): PrefRelease | null {
  const prefs = prefsOf(ctx);
  const tries: { prefs: Prefs; as: (restores: number) => PrefRelease }[] = [];
  if (prefs.jacket !== 'either') {
    tries.push({
      prefs: { ...prefs, jacket: 'either' },
      as: (restores) => ({ what: 'jacket', restores }),
    });
  }
  for (const family of prefs.avoid) {
    tries.push({
      prefs: { ...prefs, avoid: prefs.avoid.filter((f) => f !== family) },
      as: (restores) => ({ what: 'avoid', family, restores }),
    });
  }
  let best: PrefRelease | null = null;
  for (const t of tries) {
    const restores = count({ ...ctx, prefs: t.prefs });
    if (restores > (best?.restores ?? 0)) best = t.as(restores);
  }
  return best;
}

const ids = (p: Piece | null): PieceIds | null => (p ? [p.garment.id, p.color.id] : null);

/** A large prime (Knuth's multiplicative hash constant): coprime to any space we enumerate. */
const SPREAD = 2_654_435_761;

/**
 * `tries` distinct indices into a space of `n`, spread over it deterministically: k × SPREAD
 * mod n. An even stride would alias with the fastest-changing slot (a stride of 2 over an even
 * number of shoes never samples the odd ones); a multiplier coprime to n can't.
 */
export function sampleIndices(n: number, tries: number): number[] {
  if (tries >= n) return Array.from({ length: n }, (_, i) => i);
  if (n >= SPREAD) throw new RangeError('The space is too large to sample.');
  return Array.from({ length: tries }, (_, k) => (k * SPREAD) % n);
}

/** The gate that removes the most of the request's combinations (stride-sampled past `sample`). */
function worstGate({ chosen, ctx }: RankRequest, sample: number): EmptyReason['gate'] {
  // Free slots hold only pieces that fit the event, as in rankAll; chosen pieces stay as chosen.
  const window = GATES.filter((g) => g.perPiece && FORMALITY_GATES.includes(g.id));
  const fits = (p: Piece, c: EvalContext) =>
    window.every((g) => !g.perPiece || g.perPiece.value(p, c) === 0);
  const cands = (slot: SlotRead): Piece[] => {
    const all = slotCandidates(slot, chosen[slot]);
    return chosen[slot] ? all : all.filter((p) => fits(p, ctx));
  };
  const layers: (Piece | null)[] =
    chosen.layer === 'none' ? [null] : [...(chosen.layer ? [] : [null]), ...cands('layer')];
  const bottoms = cands('bottom');
  const clothes: [Piece | null, Piece | null][] = [];
  for (const l of layers) {
    if (!l || !isSuitGarment(l.garment)) for (const b of bottoms) clothes.push([l, b]);
    else if (!chosen.bottom) clothes.push([l, null]); // a suit brings its own trousers
  }
  const tops = cands('top');
  const shoes = cands('footwear');
  const n = clothes.length * tops.length * shoes.length;
  if (n === 0) return null;
  const tries = Math.min(n, sample);
  const removed = new Map<string, number>();
  for (let i of sampleIndices(n, tries)) {
    const shoe = shoes[i % shoes.length];
    i = Math.floor(i / shoes.length);
    const top = tops[i % tops.length];
    const [layer, bottom] = clothes[Math.floor(i / tops.length)] ?? [null, null];
    if (!top || !shoe) continue;
    const o = resolve({
      layer: ids(layer),
      top: ids(top) ?? ['', ''],
      bottom: ids(bottom),
      footwear: ids(shoe) ?? ['', ''],
    });
    const failed = failedGates(o, ctx).map((r) => r.ruleId);
    for (const id of failed) removed.set(id, (removed.get(id) ?? 0) + 1);
  }
  // The most removals beyond formality, GATES order on a tie; formality only if nothing else.
  const most = (gates: readonly Rule[]): EmptyReason['gate'] => {
    let best: Rule | null = null;
    for (const g of gates)
      if ((removed.get(g.id) ?? 0) > (best ? (removed.get(best.id) ?? 0) : 0)) best = g;
    return best && { id: best.id, ref: best.ref, share: (removed.get(best.id) ?? 0) / tries };
  };
  const best =
    most(GATES.filter((g) => !FORMALITY_GATES.includes(g.id))) ??
    most(GATES.filter((g) => FORMALITY_GATES.includes(g.id)));
  return best;
}

/** The choices with one slot left open. */
export const without = (chosen: RankRequest['chosen'], slot: SlotRead): RankRequest['chosen'] =>
  Object.fromEntries(Object.entries(chosen).filter(([s]) => s !== slot));

const sizeOf = (chosen: RankRequest['chosen'], ctx: EvalContext): number => {
  if (!ALL_SLOTS.some((s) => chosen[s] && chosen[s] !== 'none')) return 0;
  return rankAll({ chosen, ctx }).size;
};

/** Per slot the smallest loosening that helps (the colour, else the piece); the best slot wins. */
function bestRelease({ chosen, ctx }: RankRequest): EmptyReason['release'] {
  let best: EmptyReason['release'] = null;
  for (const slot of ALL_SLOTS) {
    const choice: SlotChoice | undefined = chosen[slot];
    if (!choice) continue;
    const rest = without(chosen, slot);
    const colour =
      choice !== 'none' && choice.colorId
        ? sizeOf({ ...rest, [slot]: { garmentId: choice.garmentId } }, ctx)
        : 0;
    const option =
      colour > 0
        ? { slot, what: 'colour' as const, restores: colour }
        : { slot, what: 'piece' as const, restores: sizeOf(rest, ctx) };
    if (option.restores > (best?.restores ?? 0)) best = option;
  }
  return best;
}

/**
 * Why a find request has no outfits (CLAUDE.md §7.9): the gate beyond formality that removed
 * the most combinations, and the choice whose release brings back the most outfits. Null when
 * the request has outfits.
 */
export function whyEmpty(
  request: RankRequest,
  { sample = EMPTY_SAMPLE }: { sample?: number } = {},
): EmptyReason | null {
  if (rankAll(request).size > 0) return null;
  return {
    gate: worstGate(request, sample),
    release: bestRelease(request),
    pref: bestPref(request.ctx, (ctx) => sizeOf(request.chosen, ctx)),
  };
}

/**
 * Why there are no whole outfits: only preferences narrow them (nothing is chosen), so the
 * preference to release. Null when there are outfits.
 */
export function whyEmptyWhole(ctx: EvalContext): EmptyReason | null {
  if (rankWhole(ctx).size > 0) return null;
  return { gate: null, release: null, pref: bestPref(ctx, (c) => rankWhole(c).size) };
}
