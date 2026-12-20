/**
 * The visitor's preferences (D45, stage 2): how they'd like the outfit. Every default changes
 * nothing. The jacket and the colours to avoid narrow what is suggested: they never remove a piece
 * the visitor is wearing and never change a score, so what is left keeps its order. The look and
 * the colour approach do the opposite: they only lean the ranking (looks.ts). The weather leans it
 * too, and removes three garments: shorts and linen in the cold, an overcoat in the heat
 * (weather.ts). Pure; no React.
 */
import type { ShopperFamily } from '../data/colors';
import type { ColourApproach, Look } from '../data/looks';
import type { Weather } from '../data/weather';
import type { SlotChoice } from './enumerate';
import { colourLeanOf, leanOf } from './events';
import type { Piece } from './resolve';
import type { EvalContext, SlotRead } from './rules';
import { weatherLean } from './weather';

export interface Prefs {
  /** 'either' follows the event; 'jacket' and 'none' keep only outfits with or without one. */
  jacket: 'either' | 'jacket' | 'none';
  /** Shopper families never suggested (pieces the visitor wears are kept). */
  avoid: readonly ShopperFamily[];
  look: Look;
  colour: ColourApproach;
  weather: Weather;
}

export const DEFAULT_PREFS: Prefs = {
  jacket: 'either',
  avoid: [],
  look: 'any',
  colour: 'any',
  weather: 'any',
};

/**
 * The families the visitor is offered to avoid (D46: Browns, Greens, Reds and pinks, Yellows,
 * Purples). Whites, greys and blues are the basics and aren't offered; the engine still takes any
 * family, so its guarantees are tested beyond what the screen can ask.
 */
export const AVOIDABLE = [
  'beige-brown',
  'green',
  'pink-red',
  'yellow-orange',
  'purple',
] as const satisfies readonly ShopperFamily[];

export const prefsOf = (ctx: EvalContext): Prefs => ctx.prefs ?? DEFAULT_PREFS;

/**
 * May a slot hold this candidate, given what the visitor chose for it? A colour they chose is a
 * piece they wear, always kept. An open slot never gets what is out of place at the event
 * (events.ts) or in the weather (weather.ts), though a jacket preference wins over that for going without one. An open layer
 * follows the jacket preference; a colour the engine picks (in an open slot, or for a garment
 * chosen without its colour) must not be avoided, nor out of place at the event.
 */
export function suggestable(
  slot: SlotRead,
  choice: SlotChoice | undefined,
  piece: Piece | null,
  ctx: EvalContext,
): boolean {
  const prefs = prefsOf(ctx);
  if (choice === 'none' || choice?.colorId) return true;
  if (slot === 'layer' && !choice) {
    if (prefs.jacket === 'jacket' && !piece) return false;
    if (prefs.jacket === 'none' && piece) return false;
  }
  if (!choice && leanOf(piece, ctx) === 'never' && (piece || prefs.jacket === 'either')) {
    return false;
  }
  if (!choice && piece && weatherLean(piece, ctx) === 'never') return false;
  return (
    !piece ||
    (colourLeanOf(piece, ctx) !== 'never' && !prefs.avoid.includes(piece.color.shopperFamily))
  );
}
