/**
 * The picker's colour search and "Can't find your colour?" (D27, D31–D33; design v2.1). Pure;
 * no React. Returns data only: the wording on screen belongs to the UI.
 */
import type { Oklch } from '../color/convert';
import { deltaEOK, toSrgbGamut } from '../color/gamut';
import { COLORS, COLOR_BY_ID, normalise, resolveColorName } from './colors';
import type { ColorId } from './colors';
import { pickerColors } from './garments';
import type { GarmentDef } from './garments';

/**
 * Words shoppers filter by, and the colours each covers. Finer than the shopper families (brown
 * is not beige here), and a colour may sit under several words (coral is red, pink and orange).
 */
export const FAMILY_WORDS: Readonly<Record<string, readonly ColorId[]>> = {
  white: ['optic-white', 'cream', 'ecru'],
  grey: ['light-grey', 'mid-grey', 'charcoal', 'slate'],
  black: ['black', 'washed-black'],
  blue: [
    'navy',
    'light-blue',
    'sky-blue',
    'chambray',
    'cornflower',
    'mid-blue',
    'light-wash',
    'mid-wash',
    'dark-wash',
    'indigo-rinse',
    'slate',
  ],
  denim: ['light-wash', 'mid-wash', 'dark-wash', 'indigo-rinse', 'washed-black'],
  beige: ['stone', 'sand', 'khaki', 'ecru'],
  brown: ['camel', 'tan', 'snuff', 'taupe', 'saddle', 'tobacco', 'chocolate', 'espresso'],
  green: ['olive', 'moss', 'sage', 'forest', 'teal', 'petrol'],
  red: ['red', 'burgundy', 'oxblood', 'brick', 'rust', 'terracotta', 'coral'],
  pink: ['pale-pink', 'dusty-pink', 'salmon', 'coral'],
  purple: ['lavender', 'aubergine'],
  orange: ['rust', 'terracotta', 'salmon', 'coral', 'saddle'],
  yellow: ['mustard', 'ochre'],
};

export type ColorSearch =
  | { kind: 'empty' }
  /** One colour, selected. `offered` is false when the garment isn't usually made in it. */
  | { kind: 'pick'; colorId: ColorId; offered: boolean; typed?: string }
  /** A family word: the garment's colours in it, else the whole family as "not usual". */
  | { kind: 'family'; word: string; matches: readonly ColorId[]; others: readonly ColorId[] }
  /** Part of a name or alias, among the garment's colours. */
  | { kind: 'partial'; matches: readonly ColorId[] }
  | { kind: 'none' };

const familyWord = (q: string): string | undefined =>
  [q, q.replace(/s$/, '')].find((w) => Object.hasOwn(FAMILY_WORDS, w));

const isOwnName = (q: string, id: ColorId): boolean => {
  const color = COLOR_BY_ID.get(id);
  return !!color && (normalise(color.id) === q || normalise(color.name) === q);
};

/**
 * What a query typed into one garment's picker means. A colour's own name selects it; a family
 * word filters; a shop name or alias selects the colour it means. Search never jumps to a
 * different colour: if the garment isn't usually made in the one asked for, it is still the one
 * selected, flagged so the picker can show it under "Not usual for …".
 */
export function searchFor(garment: GarmentDef, query: string): ColorSearch {
  const q = normalise(query);
  if (!q) return { kind: 'empty' };
  const offered = pickerColors(garment);
  const id = resolveColorName(q);
  const word = familyWord(q);

  if (id && (isOwnName(q, id) || !word)) {
    return isOwnName(q, id)
      ? { kind: 'pick', colorId: id, offered: offered.includes(id) }
      : { kind: 'pick', colorId: id, offered: offered.includes(id), typed: query.trim() };
  }
  if (word) {
    const family = FAMILY_WORDS[word] ?? [];
    const matches = offered.filter((c) => family.includes(c));
    return { kind: 'family', word, matches, others: matches.length ? [] : family };
  }
  const matches = offered.filter((c) => {
    const color = COLOR_BY_ID.get(c);
    return !!color && [color.name, ...color.aliases].some((n) => normalise(n).includes(q));
  });
  return matches.length ? { kind: 'partial', matches } : { kind: 'none' };
}

/** Beyond this OKLab distance from every named colour, pairings are only a rough guide. */
export const ROUGH_PAIRING = 0.1;

export interface Pairing {
  /** The named colour the rules judge the picked colour as (`pairedAs`). */
  colorId: ColorId;
  distance: number;
  rough: boolean;
}

/**
 * "Can't find your colour?": the user's colour is kept exactly as picked, and the rules, which
 * need a named colour's roles and temperature, judge it as the nearest of every library colour.
 * Not limited to the garment's lists: those would pair a magenta shirt with a blue. Silent: the
 * user never sees the pairing, only a note when it is rough.
 */
export function pairColor(picked: Oklch): Pairing {
  const target = toSrgbGamut(picked);
  let best: Pairing | undefined;
  for (const c of COLORS) {
    const distance = deltaEOK(target, c.oklch);
    if (!best || distance < best.distance) best = { colorId: c.id, distance, rough: false };
  }
  if (!best) throw new Error('The colour library is empty.');
  return { ...best, rough: best.distance > ROUGH_PAIRING };
}
