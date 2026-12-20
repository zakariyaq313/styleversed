/**
 * What the weather adds to the ranking (D61, styling-rules.md "Weather"). Without an answer it adds
 * nothing. The event still wins: where it expects a tailored jacket, the weather leaves the jacket
 * and trousers alone. Pure; no React.
 */
import {
  seasonOfColour,
  weatherLeanAt,
  type Season,
  type Weather,
  type WeatherLean,
} from '../data/weather';
import { expectsJacket, seasonOf } from './events';
import type { Piece } from './resolve';
import { hasRole, type EvalContext } from './rules';

export const weatherOf = (ctx: EvalContext): Weather => ctx.prefs?.weather ?? 'any';

/** Whether the weather has a say in the slot at the event. */
function counts(slot: string, ctx: EvalContext): boolean {
  const weather = weatherOf(ctx);
  const indoors = ctx.event === 'home';
  if (indoors) return weather !== 'rainy' && (slot === 'top' || slot === 'bottom');
  // A journey takes a layer in any heat: cabins are cold.
  if (ctx.event === 'travel' && weather === 'hot') return slot !== 'layer';
  return !expectsJacket(ctx) || slot === 'top' || slot === 'footwear';
}

/** The piece's lean in the weather (null for no jacket); null where the weather has no say. */
export function weatherLean(p: Piece | null, ctx: EvalContext): WeatherLean | null {
  const lean = weatherLeanAt(p?.garment.id ?? 'none', weatherOf(ctx));
  return lean === 'never' || counts(p?.slot ?? 'layer', ctx) ? lean : null;
}

/**
 * Can the piece not carry a classic pair in this weather? The weather leans away from it, or it is
 * a jacket on a hot day, or grey jeans standing in for grey trousers.
 */
export const noPairInWeather = (p: Piece, ctx: EvalContext): boolean => {
  const weather = weatherOf(ctx);
  if (weather === 'any') return false;
  if (weather === 'hot' && p.slot === 'layer') return true;
  if (p.garment.id === 'jeans' && !hasRole(p, 'denim')) return true;
  const lean = weatherLean(p, ctx);
  return lean === 'soft' || lean === 'strong' || lean === 'never';
};

/** Is a piece of clothing in a colour of the season, or of the other one, and how strongly? */
export function seasonColour(
  p: Piece,
  ctx: EvalContext,
): { inSeason: boolean; strength: 'strong' | 'moderate' } | null {
  const now: Season | null = seasonOf(ctx);
  if (!now || p.slot === 'footwear' || expectsJacket(ctx)) return null;
  const row = seasonOfColour(p.color.id);
  return row && { inSeason: row.season === now, strength: row.strength };
}
