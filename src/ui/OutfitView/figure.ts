/**
 * The colour-block figure's geometry and name (CLAUDE.md §8.3), from the approved design's Figure
 * component: twelve shapes on a 240 × 400 grid. Pure, so the shapes, the outlines and the
 * accessible name are tested without a browser.
 */
import type { Oklch } from '../../color/convert';
import { cssColor } from '../../color/css';
import type { ResolvedOutfit } from '../../engine/resolve';
import type { FigureAsk } from '../../figure/service';
import type { PieceSlot } from '../../state/answers';
import { blockGuard } from '../../theme/guard';

export const FIGURE_WIDTH = 240;
export const FIGURE_HEIGHT = 400;
export const FIGURE_RATIO = FIGURE_WIDTH / FIGURE_HEIGHT;

interface Shape {
  slot: PieceSlot;
  x: number;
  y: number;
  w: number;
  h: number;
  /** As the design writes it, in pixels at every size. */
  radius: string;
  clip?: string;
}

/** Sleeves and body; waistband and legs; jacket sleeves and fronts (the lapels cut by clip); shoes. */
const SHAPES: readonly Shape[] = [
  { slot: 'top', x: 36, y: 48, w: 26, h: 144, radius: '13px 13px 6px 6px' },
  { slot: 'top', x: 178, y: 48, w: 26, h: 144, radius: '13px 13px 6px 6px' },
  { slot: 'top', x: 62, y: 38, w: 116, h: 170, radius: '22px 22px 6px 6px' },
  { slot: 'bottom', x: 66, y: 190, w: 108, h: 30, radius: '4px' },
  { slot: 'bottom', x: 66, y: 214, w: 53, h: 164, radius: '0 0 5px 5px' },
  { slot: 'bottom', x: 121, y: 214, w: 53, h: 164, radius: '0 0 5px 5px' },
  { slot: 'layer', x: 30, y: 42, w: 32, h: 152, radius: '15px 15px 6px 6px' },
  { slot: 'layer', x: 178, y: 42, w: 32, h: 152, radius: '15px 15px 6px 6px' },
  {
    slot: 'layer',
    x: 58,
    y: 34,
    w: 59,
    h: 190,
    radius: '24px 2px 4px 8px',
    clip: 'polygon(0 0, 58% 0, 100% 34%, 100% 100%, 0 100%)',
  },
  {
    slot: 'layer',
    x: 123,
    y: 34,
    w: 59,
    h: 190,
    radius: '2px 24px 8px 4px',
    clip: 'polygon(42% 0, 100% 0, 100% 100%, 0 100%, 0 34%)',
  },
  { slot: 'footwear', x: 56, y: 381, w: 58, h: 19, radius: '10px 10px 3px 10px' },
  { slot: 'footwear', x: 126, y: 381, w: 58, h: 19, radius: '10px 10px 10px 3px' },
];

export interface FigureRect extends Shape {
  fill: string;
  /** A 1.5 px outline in the block's own hue when it is under 3:1 on the panel; else null. */
  guard: string | null;
}

/** Your own colours by slot (D32): shown exactly, in place of the colour they are judged as. */
export type OwnColors = Partial<Record<PieceSlot, Oklch>>;

const colorOf = (o: ResolvedOutfit, own: OwnColors, slot: PieceSlot): Oklch | null =>
  own[slot] ?? o[slot]?.color.oklch ?? null;

/** The shapes to draw, in paint order, with their fills and outlines against the panel. */
export function figureRects(o: ResolvedOutfit, own: OwnColors, panel: Oklch | null): FigureRect[] {
  return SHAPES.flatMap((shape) => {
    const color = colorOf(o, own, shape.slot);
    if (!color) return [];
    const guard = panel ? blockGuard(color, panel) : null;
    return [{ ...shape, fill: cssColor(color), guard: guard ? cssColor(guard) : null }];
  });
}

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
export function figureAsk(o: ResolvedOutfit, own: OwnColors, panel: Oklch): FigureAsk {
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
    panel,
  };
}
