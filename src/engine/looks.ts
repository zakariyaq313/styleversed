/**
 * What the visitor's look and colour approach add to the ranking (D60, styling-rules.md "Looks and
 * colour approach"). Without an answer neither applies. They only lean, and the event wins: where
 * it expects a tailored jacket, they count only on what the event leans towards too. Pure; no React.
 */
import { EARTHY, LOOKS, type ColourApproach, type Look } from '../data/looks';
import { colourLeanOf, expectsJacket, jacketRange, leanOf } from './events';
import type { Piece } from './resolve';
import { hasRole, hasTag, type EvalContext } from './rules';
import { noPairInWeather, weatherOf } from './weather';

export const lookOf = (ctx: EvalContext): Look => ctx.prefs?.look ?? 'any';
export const approachOf = (ctx: EvalContext): ColourApproach => ctx.prefs?.colour ?? 'any';

const defOf = (ctx: EvalContext) => {
  const look = lookOf(ctx);
  return look === 'any' ? null : LOOKS[look];
};
const isClothing = (p: Piece): boolean => p.slot !== 'footwear';
const toward = (lean: string | null): boolean => lean === null || lean === 'leads' || lean === 'in';

/**
 * Does the look wear the garment, avoid it, or neither? Null without a look. Where the event expects
 * a tailored jacket it settles the jacket and trousers, and the look only adds its shirt and shoes.
 */
export function lookLean(p: Piece, ctx: EvalContext): 'wears' | 'avoids' | 'neither' | null {
  const def = defOf(ctx);
  if (!def) return null;
  const cold = weatherOf(ctx) === 'cold' ? (def.wearsInCold ?? []) : [];
  const wears = [...def.wears, ...cold].includes(p.garment.id);
  if (expectsJacket(ctx)) {
    const free = p.slot === 'top' || p.slot === 'footwear';
    return wears && free && toward(leanOf(p, ctx)) ? 'wears' : 'neither';
  }
  if (wears) return 'wears';
  return def.avoids.includes(p.garment.id) ? 'avoids' : 'neither';
}

/** Is a piece of clothing in the look's palette, or in a colour it avoids? */
export function lookColour(p: Piece, ctx: EvalContext): 'in' | 'avoided' | null {
  const def = defOf(ctx);
  if (!def || !isClothing(p)) return null;
  const has = (ids: readonly string[]) => ids.includes(p.color.id);
  if (has(def.avoidsColours)) return 'avoided';
  return has(def.colours) ? 'in' : null;
}

/** Does a piece answer the colour approach, or break it? Shoes count only towards Earthy. */
export function approachFit(p: Piece, ctx: EvalContext): 'answers' | 'breaks' | null {
  const approach = approachOf(ctx);
  if (approach === 'any') return null;
  if (approach === 'neutrals') return isClothing(p) && !hasRole(p, 'neutral') ? 'breaks' : null;
  if (expectsJacket(ctx) && !toward(colourLeanOf(p, ctx))) return null;
  // A bright tailored jacket is more than a pop.
  const answers =
    approach === 'earthy'
      ? EARTHY.some((id) => id === p.color.id)
      : isClothing(p) && hasRole(p, 'accent') && !hasTag(p, 'tailored-jacket');
  return answers ? 'answers' : null;
}

/** Shoes in black, when the look has a palette without it. */
export const tooBlack = (p: Piece, ctx: EvalContext): boolean =>
  p.slot === 'footwear' &&
  p.color.id === 'black' &&
  hasPalette(ctx) &&
  !defOf(ctx)?.colours.includes('black');

/** Has the look a palette of its own? */
export const hasPalette = (ctx: EvalContext): boolean => !!defOf(ctx)?.colours.length;

/**
 * Does the event lean towards it, and the look wear it? A classic pair counts only when that holds
 * for each of its garments (D58, D60). Neutral isn't enough, or a soft blazer, neutral among
 * friends, would still bring the navy-blazer pairs and their bonus to the top. Where the event
 * expects a tailored jacket, its own pairs stand whatever the look. Elsewhere a pair also drops out
 * when the weather leans away from one of its garments (D61), and a rugged look has
 * none: they pair dress trousers, dress shoes and white sneakers, and would beat denim and boots.
 */
export function belongs(p: Piece | null, ctx: EvalContext): boolean {
  if (!toward(leanOf(p, ctx))) return false;
  if (!p || expectsJacket(ctx)) return true;
  if (noPairInWeather(p, ctx)) return false;
  return lookOf(ctx) !== 'rugged' && (lookLean(p, ctx) ?? 'wears') === 'wears';
}

const TAILORING = ['suit', 'sport-coat', 'unstructured-blazer'];

/**
 * How many of the six outfits shown first carry a tailored jacket; null without an event. Where the
 * event only welcomes some, a look that wears none may show none, and so may a hot day.
 */
export function jacketsShown(ctx: EvalContext): readonly [least: number, most: number] | null {
  const shown = jacketRange(ctx);
  const def = defOf(ctx);
  if (!shown || expectsJacket(ctx)) return shown;
  if (weatherOf(ctx) === 'hot') return [0, shown[1]];
  if (!def) return shown;
  return TAILORING.some((id) => def.wears.includes(id)) ? shown : [0, shown[1]];
}
