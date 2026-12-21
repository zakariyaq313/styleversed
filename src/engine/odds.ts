/**
 * What is wrong with a whole outfit before any detail counts (CLAUDE.md §7.10, D76): pieces the
 * event rules out, then pieces that can't be worn together, told as Nothing fits tells them, with
 * one change that settles it all.
 */
import type { ColorId } from '../data/colors';
import { issuesOf, type Fix } from './check';
import { leanOf } from './events';
import { rankAll, type RankRequest } from './enumerate';
import { prefsOf } from './prefs';
import { resolve, type OutfitIds, type PieceIds } from './resolve';
import { ALL_SLOTS, type EvalContext, type SlotRead } from './rules';
import { eventsFor, letGo, whyStuck, type Fault } from './stuck';
import { rankWhole } from './whole';

export interface Odds {
  faults: readonly Fault[];
  /** Up to three events that take the whole outfit, the nearest in dress first. */
  events: readonly string[];
  /** The pieces at fault replaced, and a jacket added where the event expects one. */
  fix: Fix;
}

type Chosen = RankRequest['chosen'];

/** How far down the ranking to look for a change that leaves nothing to say. */
const LOOK = 200;

/** The visitor's outfit as a choice for every slot; going without a jacket is one too. */
const chosenIn = (ids: OutfitIds): Chosen => {
  const chosen: Chosen = {};
  for (const slot of ALL_SLOTS) {
    const piece = ids[slot];
    if (piece) chosen[slot] = { garmentId: piece[0], colorId: piece[1] as ColorId };
  }
  chosen.layer ??= 'none';
  return chosen;
};

function fixFor(ids: OutfitIds, kept: Chosen, ctx: EvalContext): Fix {
  const own = Object.values(kept).some((c) => c !== 'none');
  // With nothing kept it's a new outfit, still without a jacket if that was fine.
  const bare: EvalContext = { ...ctx, prefs: { ...prefsOf(ctx), jacket: 'none' } };
  const list = own ? rankAll({ chosen: kept, ctx }) : rankWhole(kept.layer === 'none' ? bare : ctx);
  const outfitAt = (rank: number): OutfitIds => {
    const { layer, top, bottom, footwear } = list.at(rank).outfit;
    const idsOf = (p: typeof top): PieceIds => [p.garment.id, p.color.id];
    return {
      layer: layer && idsOf(layer),
      top: idsOf(top),
      bottom: layer?.garment === bottom.garment ? null : idsOf(bottom),
      footwear: idsOf(footwear),
    };
  };
  const clean = (outfit: OutfitIds) => issuesOf(outfit, ctx).length === 0;
  let outfit = outfitAt(0);
  for (let rank = 0; rank < Math.min(LOOK, list.size); rank++) {
    const next = outfitAt(rank);
    if (!clean(next)) continue;
    outfit = next;
    break;
  }
  const changes = ALL_SLOTS.flatMap((slot) => {
    const [was, now] = [ids[slot], outfit[slot]];
    return now && (was?.[0] !== now[0] || was[1] !== now[1]) ? [{ slot, ids: now }] : [];
  });
  return { changes, outfit, resolves: [], clean: clean(outfit) };
}

/** Null when only details are left to say, or nothing. */
export function atOdds(ids: OutfitIds, ctx: EvalContext): Odds | null {
  const o = resolve(ids);
  const chosen = chosenIn(ids);
  const misplaced = ALL_SLOTS.filter(
    (slot) => chosen[slot] && o[slot] && leanOf(o[slot], ctx) === 'never',
  );
  // What goes anyway can't be what the others clash with.
  const stuck = whyStuck({ chosen: letGo(chosen, misplaced), ctx });
  const ruledOut = whyStuck({ chosen, ctx })?.faults.filter((f) => f.kind !== 'clash') ?? [];
  const faultIn = (slot: SlotRead): Fault[] => {
    const fault =
      ruledOut.find((f) => f.slot === slot) ?? stuck?.faults.find((f) => f.slot === slot);
    if (fault) return [fault];
    return misplaced.includes(slot) ? [{ slot, kind: 'out-of-place', anyColour: true }] : [];
  };
  const faults = ALL_SLOTS.flatMap(faultIn);
  if (faults.length === 0) return null;
  const kept = letGo(
    chosen,
    faults.map((f) => f.slot),
  );
  // Going without a jacket is changed too, where the event expects one.
  if (kept.layer === 'none' && leanOf(null, ctx) === 'never') delete kept.layer;
  return { faults, events: eventsFor(chosen, ctx), fix: fixFor(ids, kept, ctx) };
}
