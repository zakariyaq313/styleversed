/**
 * What the chosen event adds to the ranking (D41, styling-rules.md "Events"): how its garments
 * lean, which are never suggested there, and where a classic pair belongs. Without a particular
 * event none of it applies. Pure; no React.
 */
import { colourLeanAt, type ColourLean } from '../data/eventColours';
import { JACKETS_SHOWN, leanAt, type Lean } from '../data/eventLeans';
import { GARMENTS } from '../data/garments';
import type { Piece, ResolvedOutfit } from './resolve';
import { hasTag, type EvalContext } from './rules';

const LAYERS = GARMENTS.filter((g) => g.slot === 'layer').map((g) => g.id);

/** The piece's lean at the event; null for no piece is the lean of wearing no jacket. */
export const leanOf = (p: Piece | null, ctx: EvalContext): Lean | null =>
  leanAt(p?.garment.id ?? 'none', ctx.event);

/** How the event leans towards the piece's colour, on that garment. */
export const colourLeanOf = (p: Piece, ctx: EvalContext): ColourLean =>
  colourLeanAt(p.garment, p.color.id, ctx.event, ctx.time);

const welcome = (lean: Lean | null): boolean =>
  lean === 'leads' || lean === 'in' || lean === 'neutral';

/** Whether the event is fine with a jacket of some kind, and with none (D40's mix needs both). */
export const welcomesJackets = (ctx: EvalContext): boolean =>
  !ctx.event || LAYERS.some((id) => welcome(leanAt(id, ctx.event) ?? 'neutral'));
export const welcomesNone = (ctx: EvalContext): boolean => welcome(leanOf(null, ctx) ?? 'neutral');

export const tailored = (o: ResolvedOutfit): boolean =>
  !!o.layer && hasTag(o.layer, 'tailored-jacket');

/** How many of the six outfits shown first carry a tailored jacket; null without an event. */
export const jacketRange = (ctx: EvalContext): readonly [least: number, most: number] | null =>
  JACKETS_SHOWN[ctx.event ?? ''] ?? null;

/** Does the event expect a tailored jacket: a client, an interview, a wedding, a party? */
export const expectsJacket = (ctx: EvalContext): boolean => (jacketRange(ctx)?.[0] ?? 0) >= 4;
