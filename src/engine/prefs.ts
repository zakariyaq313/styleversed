/**
 * The visitor's preferences (D45, stage 2): how they'd like the outfit. Every default changes
 * nothing. Preferences narrow what is suggested; they never remove a piece the visitor is wearing,
 * and they never change a score, so what is left keeps its order. Pure; no React.
 */
import type { ShopperFamily } from '../data/colors';
import type { SlotChoice } from './enumerate';
import type { Piece } from './resolve';
import type { EvalContext, SlotRead } from './rules';

export interface Prefs {
  /** 'either' follows the event; 'jacket' and 'none' keep only outfits with or without one. */
  jacket: 'either' | 'jacket' | 'none';
  /** Shopper families never suggested (pieces the visitor wears are kept). */
  avoid: readonly ShopperFamily[];
}

export const DEFAULT_PREFS: Prefs = { jacket: 'either', avoid: [] };

export const prefsOf = (ctx: EvalContext): Prefs => ctx.prefs ?? DEFAULT_PREFS;

/**
 * May a slot hold this candidate, given what the visitor chose for it? A colour they chose is a
 * piece they wear, always kept. An open layer follows the jacket preference; a colour the engine
 * picks (in an open slot, or for a garment chosen without its colour) must not be avoided.
 */
export function suggestable(
  slot: SlotRead,
  choice: SlotChoice | undefined,
  piece: Piece | null,
  prefs: Prefs,
): boolean {
  if (choice === 'none' || choice?.colorId) return true;
  if (slot === 'layer' && !choice) {
    if (prefs.jacket === 'jacket' && !piece) return false;
    if (prefs.jacket === 'none' && piece) return false;
  }
  return !piece || !prefs.avoid.includes(piece.color.shopperFamily);
}
