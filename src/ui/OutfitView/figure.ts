/**
 * What the photo figure is asked to draw for an outfit, and its name in words (CLAUDE.md §8.3). Pure,
 * so both are tested without a browser.
 */
import type { ResolvedOutfit } from '../../engine/resolve';
import { capital, pieceName, type SlotRead } from '../../engine/rules';
import type { FigureAsk } from '../../figure/service';

const SLOTS: readonly SlotRead[] = ['layer', 'top', 'bottom', 'footwear'];

/** "Navy soft blazer, optic white casual shirt, … and tobacco leather loafers", a suit once. */
export function figureLabel(o: ResolvedOutfit): string {
  const suit = !!o.layer && o.layer.garment === o.bottom.garment;
  const names = SLOTS.flatMap((slot) => {
    const piece = o[slot];
    if (!piece || (slot === 'bottom' && suit)) return [];
    return [pieceName(piece, { plural: slot === 'footwear' })];
  });
  const last = names.pop() ?? '';
  return capital(names.length > 0 ? `${names.join(', ')} and ${last}` : last);
}

/** Each piece's garment and colour. */
export const figureAsk = ({ layer, top, bottom, footwear }: ResolvedOutfit): FigureAsk => ({
  garments: {
    layer: layer?.garment.id ?? null,
    top: top.garment.id,
    bottom: bottom.garment.id,
    footwear: footwear.garment.id,
  },
  colors: {
    layer: layer?.color.oklch ?? null,
    top: top.color.oklch,
    bottom: bottom.color.oklch,
    footwear: footwear.color.oklch,
  },
});
