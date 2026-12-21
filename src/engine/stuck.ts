/**
 * Why nothing goes with the visitor's own pieces (CLAUDE.md §7.9, D75): the fewest of them to let
 * go so that something does, what is wrong with each, and the events that would take them all.
 */
import { COLOR_BY_ID, type ColorId } from '../data/colors';
import { coveredSlots, type GarmentDef } from '../data/garments';
import { EVENTS, OCCASIONS, windowAt } from '../data/occasions';
import { rankAll, slotCandidates, type RankRequest } from './enumerate';
import { colourLeanOf, leanOf } from './events';
import { failedGates } from './gates';
import { pieceRange, rangeGap, type Range } from './metrics';
import { GARMENT_BY_ID, resolve, type Piece, type PieceIds } from './resolve';
import { ALL_SLOTS, type EvalContext, type SlotRead } from './rules';

type Chosen = RankRequest['chosen'];

interface ChosenPiece {
  slot: SlotRead;
  garment: GarmentDef;
  /** Null when left to the app. */
  colorId: ColorId | null;
}

export type Fault =
  /** The event rules it out. `anyColour`: in every colour, not only this one. */
  | { slot: SlotRead; kind: 'casual' | 'dressy' | 'out-of-place'; anyColour: boolean }
  /** It can't be worn `with` those pieces: the rule every try breaks, if one does, in its words. */
  | {
      slot: SlotRead;
      kind: 'clash';
      with: readonly SlotRead[];
      rule: string | null;
      note: string | null;
    };

export interface Stuck {
  faults: readonly Fault[];
  /** Up to three events that take every piece, the nearest in dress first. */
  events: readonly string[];
}

const MOST_EVENTS = 3;
/** Outfits tried when looking for the rule two pieces always break. */
const TRIES = 200;

const chosenSlots = (chosen: Chosen): SlotRead[] =>
  ALL_SLOTS.filter((slot) => chosen[slot] && chosen[slot] !== 'none');

export const letGo = (chosen: Chosen, slots: readonly SlotRead[]): Chosen =>
  Object.fromEntries(Object.entries(chosen).filter(([s]) => !slots.includes(s as SlotRead)));

const keep = (chosen: Chosen, slots: readonly SlotRead[]): Chosen =>
  letGo(
    chosen,
    ALL_SLOTS.filter((s) => !slots.includes(s)),
  );

const sizeOf = (chosen: Chosen, ctx: EvalContext): number =>
  chosenSlots(chosen).length === 0 ? 0 : rankAll({ chosen, ctx }).size;

/** Every way to take `n` of the slots, in order. */
function choose(slots: readonly SlotRead[], n: number): SlotRead[][] {
  if (n === 0) return [[]];
  return slots.flatMap((slot, i) =>
    choose(slots.slice(i + 1), n - 1).map((rest) => [slot, ...rest]),
  );
}

/** The fewest pieces whose going leaves outfits; of several such sets, the one that leaves the most. */
function fewest(chosen: Chosen, ctx: EvalContext): SlotRead[] {
  const slots = chosenSlots(chosen);
  for (let n = 1; n < slots.length; n++) {
    let best: { slots: SlotRead[]; size: number } | null = null;
    for (const some of choose(slots, n)) {
      const size = sizeOf(letGo(chosen, some), ctx);
      if (size > (best?.size ?? 0)) best = { slots: some, size };
    }
    if (best) return best.slots;
  }
  return slots;
}

function pieceOf(chosen: Chosen, slot: SlotRead): ChosenPiece | null {
  const choice = chosen[slot];
  const garment = choice && choice !== 'none' ? GARMENT_BY_ID.get(choice.garmentId) : undefined;
  if (!choice || choice === 'none' || !garment) return null;
  return { slot, garment, colorId: choice.colorId ?? null };
}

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

/** The rule that every outfit with these pieces breaks, tried over a spread of what else there is. */
function always(chosen: Chosen, ctx: EvalContext): { rule: string; note: string | null } | null {
  const suit = pieceOf(chosen, 'layer')?.garment;
  const covered = suit && coveredSlots(suit).length > 1;
  // Outfits without a jacket are tried when none is chosen: it is the slot that can be empty.
  const options = ALL_SLOTS.map((slot): (Piece | null)[] =>
    (slot === 'layer' && (!chosen.layer || chosen.layer === 'none')) ||
    (slot === 'bottom' && covered)
      ? [null]
      : slotCandidates(slot, chosen[slot]),
  );
  const n = options.reduce((product, o) => product * o.length, 1);
  if (n === 0) return null;
  let broken: Map<string, string | null> | null = null;
  for (const index of sampleIndices(n, Math.min(n, TRIES))) {
    let i = index;
    const [layer, top, bottom, footwear] = options.map((o): PieceIds | null => {
      const p = o[i % o.length];
      i = Math.floor(i / o.length);
      return p ? [p.garment.id, p.color.id] : null;
    });
    if (!top || !footwear) return null;
    const outfit = resolve({ layer: layer ?? null, top, bottom: bottom ?? null, footwear });
    const now = new Map(failedGates(outfit, ctx).map((r) => [r.ruleId, r.note ?? null]));
    if (!broken) broken = now;
    else {
      for (const [rule, note] of broken) {
        if (!now.has(rule)) broken.delete(rule);
        // A note that changes with what else is worn is about that, not the visitor's pieces.
        else if (now.get(rule) !== note) broken.set(rule, null);
      }
    }
    if (broken.size === 0) return null;
  }
  const [first] = broken ?? [];
  return first ? { rule: first[0], note: first[1] } : null;
}

/** The levels a piece can reach: with no colour yet, the garment's full range. */
function rangeOf({ slot, garment, colorId }: ChosenPiece): Range {
  const color = colorId ? COLOR_BY_ID.get(colorId) : undefined;
  return color ? pieceRange({ slot, garment, color }) : garment.formality;
}

/** Nothing the piece can be worn as reaches the event's levels. */
function missesEvent(piece: ChosenPiece, { occasion, event }: EvalContext): boolean {
  if (!event) return false;
  const [min, max] = windowAt(occasion, event);
  return rangeGap(rangeOf(piece), { min, max }) > 0;
}

function faultOf(slot: SlotRead, chosen: Chosen, faults: readonly SlotRead[], ctx: EvalContext) {
  const piece = pieceOf(chosen, slot);
  if (piece && missesEvent(piece, ctx)) {
    const target = OCCASIONS[ctx.occasion].target ?? 0;
    return {
      slot,
      kind: rangeOf(piece).max < target ? ('casual' as const) : ('dressy' as const),
      anyColour: missesEvent({ ...piece, colorId: null }, ctx),
    };
  }
  // A piece that stays explains more than one that goes too.
  const others = chosenSlots(chosen).filter((s) => s !== slot);
  const clashing = others.filter((s) => sizeOf(keep(chosen, [slot, s]), ctx) === 0);
  const stays = clashing.filter((s) => !faults.includes(s));
  const partner = stays[0] ?? clashing[0];
  const broken = always(partner ? keep(chosen, [slot, partner]) : chosen, ctx);
  return {
    slot,
    kind: 'clash' as const,
    with: partner ? [partner] : others,
    rule: broken?.rule ?? null,
    note: broken?.note ?? null,
  };
}

/** The other events these pieces suit, the nearest in dress first. */
export function eventsFor(chosen: Chosen, ctx: EvalContext): string[] {
  const target = OCCASIONS[ctx.occasion].target;
  if (target === null) return [];
  const far = (o: keyof typeof OCCASIONS) => Math.abs((OCCASIONS[o].target ?? target) - target);
  const found: string[] = [];
  const others = EVENTS.filter((e) => e.id !== ctx.event && OCCASIONS[e.occasion].target !== null);
  for (const { id, occasion } of [...others].sort((a, b) => far(a.occasion) - far(b.occasion))) {
    const there: EvalContext = { ...ctx, occasion, event: id };
    delete there.time;
    if (chosen.layer === 'none' && leanOf(null, there) === 'never') continue;
    const welcome = chosenSlots(chosen).every((slot) =>
      slotCandidates(slot, chosen[slot]).every(
        (p) => leanOf(p, there) !== 'never' && colourLeanOf(p, there) !== 'never',
      ),
    );
    if (welcome && sizeOf(chosen, there) > 0) found.push(id);
    if (found.length === MOST_EVENTS) break;
  }
  return found;
}

/**
 * Null when something does go with them. How's answers are never to blame: with any of them, the
 * catalogue still has something for pieces that work without (tested).
 */
export function whyStuck({ chosen, ctx }: RankRequest): Stuck | null {
  if (chosenSlots(chosen).length === 0 || sizeOf(chosen, ctx) > 0) return null;
  const events = eventsFor(chosen, ctx);
  const slots = fewest(chosen, ctx);
  return { faults: slots.map((slot) => faultOf(slot, chosen, slots, ctx)), events };
}
