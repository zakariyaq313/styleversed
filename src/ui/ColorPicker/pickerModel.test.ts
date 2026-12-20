import { describe, expect, it } from 'vitest';
import { COLOR_BY_ID } from '../../data/colors';
import { GARMENTS, otherColors } from '../../data/garments';
import { pickerModel } from './pickerModel';

const g = (id: string) => {
  const found = GARMENTS.find((x) => x.id === id);
  if (!found) throw new Error(id);
  return found;
};
const lightness = (id: string) => COLOR_BY_ID.get(id as never)?.oklch[0] ?? 0;

describe('pickerModel', () => {
  it('shows the usual and less common colours, each light to dark, then offers the rest', () => {
    const m = pickerModel(g('ocbd'), '', null, false);
    expect(m.groups.map((x) => x.name)).toEqual(['Usual for a casual shirt', 'Less common']);
    for (const group of m.groups) {
      const ls = group.ids.map(lightness);
      expect(ls).toEqual([...ls].sort((a, b) => b - a));
    }
    expect(m.more).toEqual({
      label: `Show ${String(otherColors(g('ocbd')).length)} more colours`,
      sub: 'not usual for casual shirts, but yours might be',
      open: false,
    });
    expect(m.note).toBe('');
  });

  it('drops the article for plural names', () => {
    expect(pickerModel(g('chinos'), '', null, false).groups[0]?.name).toBe('Usual for chinos');
  });

  it('lists the rest of the library, in family order, when opened', () => {
    const m = pickerModel(g('ocbd'), '', null, true);
    expect(m.groups.at(-1)).toEqual({
      name: 'Not usual for casual shirts',
      ids: otherColors(g('ocbd')),
    });
    expect(m.more?.label).toBe('Show fewer colours');
  });

  it('keeps the rest open, with no way to collapse it, when the current colour is one of them', () => {
    const other = otherColors(g('ocbd'))[0];
    if (!other) throw new Error('no other colours');
    const m = pickerModel(g('ocbd'), '', { kind: 'library', id: other }, false);
    expect(m.groups.at(-1)?.ids).toContain(other);
    expect(m.selected).toBe(other);
    // Collapsing would hide the selected colour, so "Show fewer colours" isn't offered.
    expect(m.more).toBeNull();
  });

  it('selects a colour by its own name', () => {
    const m = pickerModel(g('ocbd'), 'optic white', null, false);
    expect(m).toMatchObject({
      searchPick: 'optic-white',
      selected: 'optic-white',
      note: 'Optic White selected.',
    });
  });

  it('says what a shop name is called here', () => {
    const m = pickerModel(g('ocbd'), 'maroon', null, false);
    expect(m.searchPick).toBe('burgundy');
    expect(m.note).toBe('“maroon” is called Burgundy here.');
  });

  it('still selects a colour the garment isn’t usually made in, under "Not usual for …"', () => {
    const m = pickerModel(g('dress-shirt'), 'mustard', null, false);
    expect(m.searchPick).toBe('mustard');
    expect(m.note).toBe('Formal shirts aren’t usually Mustard, but if yours is, it’s selected.');
    expect(m.groups).toEqual([{ name: 'Not usual for formal shirts', ids: ['mustard'] }]);
    expect(m.more).toBeNull();
  });

  it('filters by a family word, and names the count', () => {
    const m = pickerModel(g('ocbd'), 'greens', null, false);
    const shown = m.groups.flatMap((x) => x.ids);
    expect(shown.length).toBeGreaterThan(0);
    expect(m.note).toBe(`Showing ${String(shown.length)} greens for casual shirts.`);
    expect(m.more).toBeNull();
  });

  it('shows a whole family as not usual when the garment has none of it', () => {
    const m = pickerModel(g('dress-shirt'), 'yellow', null, false);
    expect(m.note).toBe('Formal shirts aren’t usually yellow. If yours is, choose it below.');
    expect(m.groups).toEqual([{ name: 'Not usual for formal shirts', ids: ['ochre', 'mustard'] }]);
  });

  it('filters by part of a name', () => {
    expect(pickerModel(g('ocbd'), 'optic', null, false).note).toBe('1 match.');
  });

  it('says when nothing matches', () => {
    expect(pickerModel(g('ocbd'), 'zzz', null, false).note).toBe(
      'No colour called “zzz”. Try a family, like green or brown, or “Can’t find your colour?” below.',
    );
  });

  it('selects no tile for your own colour', () => {
    const m = pickerModel(
      g('ocbd'),
      '',
      { kind: 'custom', oklch: [0.4, 0.1, 8], pairedAs: 'burgundy' },
      false,
    );
    expect(m.selected).toBeNull();
  });
});
