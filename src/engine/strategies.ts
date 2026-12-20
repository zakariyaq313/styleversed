import { clothing, contrastBand, isChromatic, isTonal } from './metrics';
import type { ResolvedOutfit } from './resolve';
import { hasRole, type EvalContext } from './rules';
import { CANON } from './score';

export type StrategyId =
  | 'business-classic'
  | 'high-low'
  | 'denim-anchor'
  | 'colour-pop'
  | 'high-contrast'
  | 'balanced'
  | 'soft-contrast'
  | 'tonal';

export interface Strategy {
  id: StrategyId;
  name: string;
}

const canon = (id: string) => {
  const pair = CANON.find((p) => p.id === id);
  if (!pair) throw new Error(`No canon pair ${id}`);
  return pair;
};
const BUSINESS_FORMAL = canon('business-formal-template');
const HIGH_LOW = canon('high-low');

const BY_BAND = {
  high: { id: 'high-contrast', name: 'High Contrast' },
  balanced: { id: 'balanced', name: 'Balanced Neutrals' },
  soft: { id: 'soft-contrast', name: 'Soft Contrast' },
} as const satisfies Record<string, Strategy>;

/** Tonal outfits are named by their family: all achromatic is grey, all blue is navy, else earth. */
function tonalName(o: ResolvedOutfit): string {
  const chromatic = clothing(o).filter((p) => isChromatic(p.color));
  if (chromatic.length === 0) return 'Tonal Grey';
  if (chromatic.every((p) => p.color.shopperFamily === 'blue')) return 'Tonal Navy';
  return 'Tonal Earth';
}

/**
 * The outfit's strategy (styling-rules.md, Strategies): the specific names first, in this
 * order, then the top against the bottom (R2), with soft tonal outfits named by family (R4).
 */
export function strategyOf(o: ResolvedOutfit, ctx: EvalContext): Strategy {
  // A name says what the outfit is, wherever it's worn, so the event doesn't come into it.
  const anywhere: EvalContext = { occasion: ctx.occasion };
  if (ctx.options) anywhere.options = ctx.options;
  if (BUSINESS_FORMAL.holds(o, anywhere)) {
    return { id: 'business-classic', name: 'Business Classic' };
  }
  if (HIGH_LOW.holds(o, anywhere)) return { id: 'high-low', name: 'Smart Casual High-Low' };
  if (hasRole(o.bottom, 'denim') && hasRole(o.top, 'neutral'))
    return { id: 'denim-anchor', name: 'Denim Anchor' };
  const pieces = clothing(o);
  const accents = pieces.filter((p) => hasRole(p, 'accent'));
  if (accents.length === 1 && pieces.every((p) => p === accents[0] || hasRole(p, 'neutral')))
    return { id: 'colour-pop', name: 'Colour Pop' };
  const band = contrastBand(o.top.color, o.bottom.color);
  if (band === 'soft' && isTonal(o)) return { id: 'tonal', name: tonalName(o) };
  return BY_BAND[band];
}
