/**
 * The picker for a piece the visitor owns (D31, D73): the garment's usual colours first, every
 * library colour under its family, and what a search says. The search rules are the first app's
 * (pickerModel), which the cutover moves here.
 */
import { COLOR_BY_ID, COLORS, type ColorId, type ShopperFamily } from '../../data/colors';
import type { GarmentDef } from '../../data/garments';
import { searchFor } from '../../data/lookup';
import type { SlotRead } from '../../engine/rules';
import { pickerModel } from '../ColorPicker/pickerModel';
import { garmentsFor } from '../../state/suggestion';

export const GARMENT_PICKER: Record<SlotRead, readonly GarmentDef[]> = {
  layer: garmentsFor('layer'),
  top: garmentsFor('top'),
  bottom: garmentsFor('bottom'),
  footwear: garmentsFor('footwear'),
};

/** The families small enough to share a chip do, so no chip opens on two or three colours. */
const FAMILIES = {
  'white-black': ['white-cream', 'grey-black'],
  blue: ['blue'],
  brown: ['beige-brown'],
  green: ['green'],
  'pink-red': ['pink-red'],
  'yellow-purple': ['yellow-orange', 'purple'],
} as const satisfies Record<string, readonly ShopperFamily[]>;

type Family = keyof typeof FAMILIES;
export type ColourTab = 'usual' | Family;

/** `dots`: colours that show what the family holds. */
export const COLOUR_TABS: readonly {
  value: ColourTab;
  label: string;
  dots?: readonly ColorId[];
}[] = [
  { value: 'usual', label: 'Usual' },
  { value: 'white-black', label: 'White, grey, black', dots: ['ecru', 'mid-grey', 'black'] },
  { value: 'blue', label: 'Blues', dots: ['light-blue', 'mid-blue', 'navy'] },
  { value: 'brown', label: 'Browns', dots: ['stone', 'camel', 'chocolate'] },
  { value: 'green', label: 'Greens', dots: ['sage', 'olive', 'forest'] },
  { value: 'pink-red', label: 'Reds and pinks', dots: ['pale-pink', 'coral', 'burgundy'] },
  { value: 'yellow-purple', label: 'Yellows and purples', dots: ['mustard', 'ochre', 'aubergine'] },
];

const lightness = (id: ColorId) => COLOR_BY_ID.get(id)?.oklch[0] ?? 0;
const lightToDark = (ids: readonly ColorId[]) =>
  [...ids].sort((a, b) => lightness(b) - lightness(a));

const familyOf = (colour: ColorId): Family | undefined => {
  const shopper = COLOR_BY_ID.get(colour)?.shopperFamily;
  return (Object.keys(FAMILIES) as Family[]).find((family) =>
    FAMILIES[family].some((f) => f === shopper),
  );
};

/** The colours under one chip, light to dark. */
export function coloursIn(garment: GarmentDef, tab: ColourTab): readonly ColorId[] {
  if (tab === 'usual') return lightToDark(garment.colors);
  return lightToDark(COLORS.map((c) => c.id).filter((id) => familyOf(id) === tab));
}

/** Where a colour is found: with the usual ones if it's one of them, else in its family. */
export function tabOf(garment: GarmentDef, colour: ColorId | null): ColourTab {
  if (!colour || garment.colors.includes(colour)) return 'usual';
  return familyOf(colour) ?? 'usual';
}

export interface PickColours {
  /** What a family word or part of a name finds; null when the chips decide what shows. */
  found: readonly ColorId[] | null;
  /** What the search found, in a sentence. */
  note: string;
  /** The one colour the search names, which is then chosen. */
  named: ColorId | null;
}

export function pickColours(garment: GarmentDef, query: string): PickColours {
  const { kind } = searchFor(garment, query);
  const { groups, note, searchPick } = pickerModel(garment, query, null, false);
  const listed = kind === 'family' || kind === 'partial';
  return {
    found: listed ? lightToDark(groups.flatMap((group) => group.ids)) : null,
    // The first app's sentence goes on to offer its own-colour chooser, which is gone (D52).
    note:
      kind === 'none'
        ? `No colour called “${query.trim()}”. Try a family, like green or brown.`
        : note,
    named: searchPick,
  };
}
