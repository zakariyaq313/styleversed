/**
 * How a link writes clothes (CLAUDE.md §10): ids, not a seed or a rank, so it keeps opening the same
 * outfit after the rules change. Reading never throws: anything off gives null.
 */
import { resolveColorName, type ColorId } from '../data/colors';
import { GARMENTS, coveredSlots } from '../data/garments';
import type { OutfitIds, PieceIds } from '../engine/resolve';
import type { SlotRead } from '../engine/rules';

const SLOTS: readonly SlotRead[] = ['layer', 'top', 'bottom', 'footwear'];
const GARMENT_BY_ID = new Map(GARMENTS.map((g) => [g.id, g]));
const isSuit = (garmentId: string): boolean => {
  const g = GARMENT_BY_ID.get(garmentId);
  return !!g && g.slot === 'layer' && coveredSlots(g).includes('bottom');
};

type Pieces = Partial<Record<SlotRead, PieceIds>>;

/** One piece, as "slot:garment.colour". */
const PART = /^(layer|top|bottom|footwear):([a-z-]+)\.([a-z-]+)$/;

/** Each slot once, in the catalogue, in a library colour (by any name it has had). */
function parsePieces(text: string): Pieces | null {
  const out: Pieces = {};
  for (const part of text.split('~')) {
    const [, slot, garmentId = '', colorName = ''] = PART.exec(part) ?? [];
    const s = slot as SlotRead | undefined;
    const color: ColorId | undefined = resolveColorName(colorName);
    if (!s || out[s] || GARMENT_BY_ID.get(garmentId)?.slot !== s || !color) return null;
    out[s] = [garmentId, color];
  }
  // A suit brings its own trousers.
  return out.layer && isSuit(out.layer[0]) && out.bottom ? null : out;
}

/** Some pieces: "top:ocbd.navy~footwear:derby.black". */
export const writePieces = (pieces: Pieces): string =>
  SLOTS.flatMap((slot) => {
    const piece = pieces[slot];
    return piece ? [`${slot}:${piece[0]}.${piece[1]}`] : [];
  }).join('~');

export const readPieces = (text: string): Pieces | null => parsePieces(text);

const NO_LAYER = 'layer:none';

/** A whole outfit, saying so when it has no jacket: "layer:none~top:ocbd.navy~…". */
export const writeOutfit = ({ layer, top, bottom, footwear }: OutfitIds): string => {
  const pieces = writePieces({
    ...(layer ? { layer } : {}),
    top,
    ...(bottom ? { bottom } : {}),
    footwear,
  });
  return layer ? pieces : `${NO_LAYER}~${pieces}`;
};

/** Null unless every piece is there, a suit standing in for the bottom. */
export function readOutfit(text: string): OutfitIds | null {
  const parts = text.split('~');
  const none = parts.filter((part) => part === NO_LAYER).length;
  const pieces = parsePieces(parts.filter((part) => part !== NO_LAYER).join('~'));
  if (!pieces || none > 1 || (none === 1) !== !pieces.layer) return null;
  const { layer = null, top, bottom = null, footwear } = pieces;
  if (!top || !footwear || (!bottom && !(layer && isSuit(layer[0])))) return null;
  return { layer, top, bottom, footwear };
}
