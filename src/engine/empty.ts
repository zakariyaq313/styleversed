import {
  isSuitGarment,
  rankAll,
  slotCandidates,
  type RankRequest,
  type SlotChoice,
} from './enumerate';
import { GATES, failedGates } from './gates';
import { resolve, type Piece, type PieceIds } from './resolve';
import { ALL_SLOTS, type EvalContext, type Rule, type SlotRead } from './rules';

/** At most this many combinations are tried for the gate count, spread evenly over the space. */
export const EMPTY_SAMPLE = 100_000;

/** Formality is reported on step 3 (conflicts); an empty result names the gate beyond it. */
const FORMALITY_GATES: readonly string[] = ['formality-gap', 'outside-event'];

export interface EmptyReason {
  /** The gate that removed the most combinations, and the share of them it removed. */
  gate: { id: string; ref: string; share: number } | null;
  /** The one choice to loosen that brings back the most outfits, and how many. */
  release: { slot: SlotRead; what: 'colour' | 'piece'; restores: number } | null;
}

const ids = (p: Piece | null): PieceIds | null => (p ? [p.garment.id, p.color.id] : null);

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
  for (let k = 0; k < tries; k++) {
    let i = Math.floor((k * n) / tries);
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
    const formality = failed.filter((id) => FORMALITY_GATES.includes(id));
    for (const id of formality.length ? formality : failed)
      removed.set(id, (removed.get(id) ?? 0) + 1);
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
  return { gate: worstGate(request, sample), release: bestRelease(request) };
}
