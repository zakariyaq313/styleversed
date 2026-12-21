/**
 * What the photo figure is asked to draw for an outfit, and its name in words (CLAUDE.md §8.3). Pure,
 * so both are tested without a browser.
 */
import type { Oklch } from '../../color/convert';
import type { ResolvedOutfit } from '../../engine/resolve';
import type { FigureAsk } from '../../figure/service';
import type { PieceSlot } from '../../state/answers';

/** Your own colours by slot (D32): shown exactly, in place of the colour they are judged as. */
export type OwnColors = Partial<Record<PieceSlot, Oklch>>;

const colorOf = (o: ResolvedOutfit, own: OwnColors, slot: PieceSlot): Oklch | null =>
  own[slot] ?? o[slot]?.color.oklch ?? null;

const LABEL_SLOTS: readonly PieceSlot[] = ['layer', 'top', 'bottom', 'footwear'];

/** "Outfit: Soft blazer, Navy; Casual shirt, Optic White; …", a suit once. */
export function figureLabel(o: ResolvedOutfit, own: OwnColors): string {
  const suit = !!o.layer && o.layer.garment === o.bottom.garment;
  const names = LABEL_SLOTS.flatMap((slot) => {
    const piece = o[slot];
    if (!piece || (slot === 'bottom' && suit)) return [];
    return [`${piece.garment.name}, ${own[slot] ? 'your own colour' : piece.color.name}`];
  });
  return `Outfit: ${names.join('; ')}`;
}

/** The photo figure for an outfit (CLAUDE.md §8.3): each piece's garment, and the colour it shows. */
export function figureAsk(o: ResolvedOutfit, own: OwnColors): FigureAsk {
  const color = (slot: PieceSlot): Oklch => {
    const c = colorOf(o, own, slot);
    if (!c) throw new Error(`The outfit has no ${slot}.`);
    return c;
  };
  return {
    garments: {
      layer: o.layer?.garment.id ?? null,
      top: o.top.garment.id,
      bottom: o.bottom.garment.id,
      footwear: o.footwear.garment.id,
    },
    colors: {
      layer: o.layer ? color('layer') : null,
      top: color('top'),
      bottom: color('bottom'),
      footwear: color('footwear'),
    },
  };
}
