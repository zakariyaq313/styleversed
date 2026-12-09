/**
 * Colour search for the picker (D27): names, aliases and shopper-family words, and the nearest
 * colour a garment comes in when the one typed isn't sold for it. Pure; no React.
 */
import type { Oklch } from '../color/convert';
import { deltaEOK } from '../color/gamut';
import { COLORS, COLOR_BY_ID, normalise, resolveColorName } from './colors';
import type { ColorId, ShopperFamily } from './colors';
import { pickerColors } from './garments';
import type { GarmentDef } from './garments';

/** Words that name a whole shopper family, as shop filters do. */
const FAMILY_WORDS: Readonly<Record<string, ShopperFamily>> = {
  white: 'white-cream',
  cream: 'white-cream',
  grey: 'grey-black',
  black: 'grey-black',
  blue: 'blue',
  beige: 'beige-brown',
  brown: 'beige-brown',
  green: 'green',
  pink: 'pink-red',
  red: 'pink-red',
  yellow: 'yellow-orange',
  orange: 'yellow-orange',
  purple: 'purple',
};

/** The colour a name or alias means, then the rest of its shopper family, in library order. */
export function searchColors(query: string): ColorId[] {
  const q = normalise(query);
  const exact = resolveColorName(q);
  const family = FAMILY_WORDS[q];
  const members = family ? COLORS.filter((c) => c.shopperFamily === family).map((c) => c.id) : [];
  return [...new Set([...(exact ? [exact] : []), ...members])];
}

export interface ColorMatch {
  colorId: ColorId;
  /** False when the garment doesn't come in the colour typed and this is the nearest it does. */
  exact: boolean;
}

/**
 * "Can't find your colour?": the colour, among those the garment is sold in, nearest (ΔE in
 * OKLab) to any colour the person picks. The rules then judge the outfit as that colour.
 */
export function nearestColorFor(garment: GarmentDef, oklch: Oklch): ColorId {
  const offered = pickerColors(garment);
  let best = offered[0] ?? garment.colors[0];
  let bestDistance = Infinity;
  for (const candidate of offered) {
    const color = COLOR_BY_ID.get(candidate);
    const d = color ? deltaEOK(oklch, color.oklch) : Infinity;
    if (d < bestDistance) {
      bestDistance = d;
      best = candidate;
    }
  }
  if (!best) throw new Error(`${garment.name} has no colours.`);
  return best;
}

/**
 * The colour to select on a garment for a typed name: the colour itself when the garment is
 * sold in it, otherwise the nearest of the colours it is sold in.
 */
export function findColorFor(garment: GarmentDef, query: string): ColorMatch | undefined {
  const id = resolveColorName(query);
  const wanted = id ? COLOR_BY_ID.get(id) : undefined;
  if (!id || !wanted) return undefined;
  return pickerColors(garment).includes(id)
    ? { colorId: id, exact: true }
    : { colorId: nearestColorFor(garment, wanted.oklch), exact: false };
}
