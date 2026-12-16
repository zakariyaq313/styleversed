import type { ColorId } from '../data/colors';
import { coveredSlots } from '../data/garments';
import { rankAll, type RankRequest, type RankedList, type SlotChoice } from './enumerate';
import type { Piece, ResolvedOutfit } from './resolve';
import { ALL_SLOTS, type SlotRead } from './rules';

const hold = (p: Piece | null): SlotChoice =>
  p ? { garmentId: p.garment.id, colorId: p.color.id as ColorId } : 'none';

/**
 * The options for one slot of the outfit on stage (CLAUDE.md §7.7): every other slot held as
 * it is on stage, the slot itself as the user chose it (their garment, any colour) or open, and
 * re-ranked. A suit is one row: its options are the other suits, with the top and shoes held.
 */
export function swaps(request: RankRequest, stage: ResolvedOutfit, slot: SlotRead): RankedList {
  const suit =
    stage.layer && coveredSlots(stage.layer.garment).includes('bottom') ? stage.layer : null;
  if (suit && slot === 'bottom')
    throw new Error('A suit is one row: swap the suit, not its trousers.');
  const chosen: RankRequest['chosen'] = {};
  for (const s of ALL_SLOTS) {
    if (s === slot) {
      const own = request.chosen[s];
      if (own) chosen[s] = own === 'none' ? own : { garmentId: own.garmentId };
      else if (suit && s === 'layer') chosen[s] = { garmentId: suit.garment.id };
    } else if (!(suit && s === 'bottom')) {
      chosen[s] = hold(stage[s]);
    }
  }
  return rankAll({ chosen, ctx: request.ctx });
}

/**
 * The order a swap list shows its options in (D38): the best option in each colour first, so the
 * first five are five colours rather than five cuts of one, then every other option; each part in
 * rank order. Every option stays in the list.
 */
export function swapOrder(list: Pick<RankedList, 'size' | 'outfit'>, slot: SlotRead): number[] {
  const seen = new Set<string>();
  const lead: number[] = [];
  const rest: number[] = [];
  for (let r = 0; r < list.size; r++) {
    const colour = list.outfit(r)[slot]?.color.id ?? 'none';
    if (seen.has(colour)) rest.push(r);
    else {
      seen.add(colour);
      lead.push(r);
    }
  }
  return [...lead, ...rest];
}
