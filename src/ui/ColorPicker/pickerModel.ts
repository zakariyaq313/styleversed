/**
 * What the colour picker shows for one garment, a search query and the current choice (CLAUDE.md
 * §8.4; design v2.1). Pure: the groups of swatches, the line under the search field and the
 * "Show N more colours" row. The rules are D31 and D33: a piece you own may be any library
 * colour, and search never jumps to a different colour.
 */
import { COLOR_BY_ID, type ColorId } from '../../data/colors';
import { otherColors, type GarmentDef } from '../../data/garments';
import { searchFor } from '../../data/lookup';
import { garmentPhrase, isPluralName, lowerName } from '../../data/wording';
import type { ColorRef } from '../../state/answers';

export interface PickerGroup {
  name: string;
  ids: readonly ColorId[];
}

export interface PickerModel {
  groups: readonly PickerGroup[];
  /** The line under the search field (a live status). */
  note: string;
  /** A search that names one colour selects it at once. */
  searchPick: ColorId | null;
  /** The tile shown as selected. */
  selected: ColorId | null;
  /** "Show N more colours", or null while a search is narrowing the list. */
  more: { label: string; sub: string; open: boolean } | null;
}

const nameOf = (id: ColorId) => COLOR_BY_ID.get(id)?.name ?? id;
const lightness = (id: ColorId) => COLOR_BY_ID.get(id)?.oklch[0] ?? 0;
const lightToDark = (ids: readonly ColorId[]) =>
  [...ids].sort((a, b) => lightness(b) - lightness(a));
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function familyLabel(word: string, n: number): string {
  if (word === 'denim') return n === 1 ? 'denim shade' : 'denim shades';
  return n === 1 ? word : `${word}s`;
}

export function pickerModel(
  garment: GarmentDef,
  query: string,
  current: ColorRef | null,
  moreToggled: boolean,
): PickerModel {
  const search = searchFor(garment, query);
  const Plural = capital(garment.plural);
  let note = '';
  let filter: readonly ColorId[] | null = null;
  let extra: readonly ColorId[] | null = null;
  let searchPick: ColorId | null = null;

  switch (search.kind) {
    case 'pick': {
      searchPick = search.colorId;
      const name = nameOf(search.colorId);
      const renamed = search.typed ? `“${search.typed}” is called ${name} here.` : '';
      if (search.offered) note = renamed || `${name} selected.`;
      else {
        extra = [search.colorId];
        note = `${renamed ? `${renamed} ` : ''}${Plural} aren’t usually ${name}, but if yours is, it’s selected.`;
      }
      break;
    }
    case 'family':
      if (search.matches.length > 0) {
        filter = search.matches;
        note = `Showing ${String(search.matches.length)} ${familyLabel(search.word, search.matches.length)} for ${garment.plural}.`;
      } else {
        extra = search.others;
        note = `${Plural} aren’t usually ${search.word}. If yours is, choose it below.`;
      }
      break;
    case 'partial':
      filter = search.matches;
      note = search.matches.length === 1 ? '1 match.' : `${String(search.matches.length)} matches.`;
      break;
    case 'none':
      note = `No colour called “${query.trim()}”. Try a family, like green or brown, or “Can’t find your colour?” below.`;
      break;
    case 'empty':
      break;
  }

  const keep = (ids: readonly ColorId[]) =>
    extra ? [] : lightToDark(filter ? ids.filter((id) => filter.includes(id)) : ids);
  const others = otherColors(garment);
  const currentId = current?.kind === 'library' ? current.id : null;
  // The current colour among the rest keeps them open: collapsing would hide the selection.
  const currentIsOther = !!currentId && others.includes(currentId);
  const moreOpen = moreToggled || currentIsOther;
  const rest = extra ? lightToDark(extra) : !filter && moreOpen ? others : null;
  const usual = isPluralName(garment) ? lowerName(garment) : garmentPhrase(garment);

  const groups: PickerGroup[] = [
    { name: `Usual for ${usual}`, ids: keep(garment.colors) },
    { name: 'Less common', ids: keep(garment.rareColors ?? []) },
    ...(rest ? [{ name: `Not usual for ${garment.plural}`, ids: rest }] : []),
  ].filter((group) => group.ids.length > 0);

  return {
    groups,
    note,
    searchPick,
    selected: searchPick ?? currentId,
    more:
      others.length > 0 && !filter && !extra && !currentIsOther
        ? {
            label: moreOpen ? 'Show fewer colours' : `Show ${String(others.length)} more colours`,
            sub: moreOpen ? '' : `not usual for ${garment.plural}, but yours might be`,
            open: moreOpen,
          }
        : null,
  };
}
