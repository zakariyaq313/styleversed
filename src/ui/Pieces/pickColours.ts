/**
 * The picker for a piece the visitor owns (D31, D73): the garment's usual colours first, every
 * library colour under its family, and what a search says (D33): it never jumps to another colour.
 */
import { COLOR_BY_ID, COLORS, type ColorId, type ShopperFamily } from '../../data/colors';
import type { GarmentDef } from '../../data/garments';
import { searchFor } from '../../data/lookup';
import { capital, type SlotRead } from '../../engine/rules';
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

const nameOf = (id: ColorId) => COLOR_BY_ID.get(id)?.name ?? id;

/** "greens", "1 green", "denim shades". */
function familyLabel(word: string, n: number): string {
  if (word === 'denim') return n === 1 ? 'denim shade' : 'denim shades';
  return n === 1 ? word : `${word}s`;
}

export function pickColours(garment: GarmentDef, query: string): PickColours {
  const search = searchFor(garment, query);
  const plural = capital(garment.plural);
  switch (search.kind) {
    case 'empty':
      return { found: null, note: '', named: null };
    case 'pick': {
      const name = nameOf(search.colorId);
      const renamed = search.typed ? `“${search.typed}” is called ${name} here.` : '';
      const unusual = `${plural} aren’t usually ${name}, but if yours is, it’s selected.`;
      return {
        found: null,
        note: search.offered
          ? renamed || `${name} selected.`
          : [renamed, unusual].filter(Boolean).join(' '),
        named: search.colorId,
      };
    }
    case 'family': {
      const n = search.matches.length;
      return {
        found: lightToDark(n > 0 ? search.matches : search.others),
        note:
          n > 0
            ? `Showing ${String(n)} ${familyLabel(search.word, n)} for ${garment.plural}.`
            : `${plural} aren’t usually ${search.word}. If yours is, choose it below.`,
        named: null,
      };
    }
    case 'partial': {
      const n = search.matches.length;
      return {
        found: lightToDark(search.matches),
        note: n === 1 ? '1 match.' : `${String(n)} matches.`,
        named: null,
      };
    }
    case 'none':
      return {
        found: null,
        note: `No colour called “${query.trim()}”. Try a family, like green or brown.`,
        named: null,
      };
  }
}
