/**
 * Turns garment and colour ids into a checked outfit (CLAUDE.md §6).
 *
 * A suit is one garment that covers Layer and Bottom: the outfit's `bottom` is then the suit
 * itself, in the suit's colour, and the key writes the suit once (as the URL does, §10).
 */
import { COLOR_BY_ID } from '../data/colors';
import type { ColorId, FabricColor } from '../data/colors';
import { GARMENTS, SLOTS, coveredSlots } from '../data/garments';
import type { GarmentDef, SlotId } from '../data/garments';
import type { Occasion } from '../data/occasions';

export type PieceIds = readonly [garmentId: string, colorId: string];

export interface OutfitIds {
  layer?: PieceIds | null;
  top: PieceIds;
  /** Omitted or null when the layer is a suit. */
  bottom?: PieceIds | null;
  footwear: PieceIds;
}

export interface Piece {
  slot: SlotId;
  garment: GarmentDef;
  color: FabricColor;
}

export interface ResolvedOutfit {
  layer: Piece | null;
  top: Piece;
  bottom: Piece;
  footwear: Piece;
  /** Canonical `slot:garment.colour` string, joined by `~`, in SLOTS order. */
  key: string;
  /** The enumerator's precomputed formality levels for an occasion (read by outfitLevel). */
  levels?: OutfitLevels;
}

export interface OutfitLevels {
  occasion: Occasion;
  base: number;
  nudged: number;
}

export const GARMENT_BY_ID: ReadonlyMap<string, GarmentDef> = new Map(
  GARMENTS.map((g) => [g.id, g]),
);

function piece(slot: SlotId, [garmentId, colorId]: PieceIds): Piece {
  const garment = GARMENT_BY_ID.get(garmentId);
  if (!garment) throw new Error(`Unknown garment "${garmentId}".`);
  if (!coveredSlots(garment).includes(slot)) {
    throw new Error(`${garment.name} doesn't go in the ${slot} slot.`);
  }
  // Any library colour: the user may own a piece in a colour it isn't usually made in (D31).
  // Candidates the engine proposes come from suggestedColors, so this only widens user input.
  const color = COLOR_BY_ID.get(colorId as ColorId);
  if (!color) throw new Error(`Unknown colour "${colorId}".`);
  return { slot, garment, color };
}

export function resolve(ids: OutfitIds): ResolvedOutfit {
  const layer = ids.layer ? piece('layer', ids.layer) : null;
  const top = piece('top', ids.top);
  const footwear = piece('footwear', ids.footwear);
  const suit = layer && coveredSlots(layer.garment).includes('bottom') ? layer : null;

  let bottom: Piece;
  if (suit) {
    if (ids.bottom) throw new Error('A suit brings its own trousers; leave the bottom empty.');
    bottom = { ...suit, slot: 'bottom' };
  } else {
    if (!ids.bottom) throw new Error('The outfit needs a bottom.');
    bottom = piece('bottom', ids.bottom);
  }

  const bySlot: Record<string, Piece | null> = { layer, top, bottom, footwear };
  const key = SLOTS.flatMap((s) => {
    if (s.id === 'bottom' && suit) return [];
    const p = bySlot[s.id];
    return [`${s.id}:${p ? `${p.garment.id}.${p.color.id}` : 'none'}`];
  }).join('~');

  return { layer, top, bottom, footwear, key };
}
