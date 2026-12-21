import { describe, expect, it } from 'vitest';
import { COLORS } from './colors.ts';
import { GARMENTS, pickerColors } from './garments.ts';
import type { GarmentDef } from './garments.ts';
import { FAMILY_WORDS, searchFor } from './lookup.ts';

const garment = (id: string): GarmentDef => {
  const g = GARMENTS.find((x) => x.id === id);
  if (!g) throw new Error(id);
  return g;
};

describe('searchFor (the picker’s search, design v2.1)', () => {
  const shirt = garment('dress-shirt');

  it('selects a colour by its own name or id', () => {
    expect(searchFor(shirt, 'Burgundy')).toEqual({
      kind: 'pick',
      colorId: 'burgundy',
      offered: true,
    });
    expect(searchFor(shirt, 'light-blue')).toEqual({
      kind: 'pick',
      colorId: 'light-blue',
      offered: true,
    });
  });

  it('selects the colour a shop name means, and says which word it came from', () => {
    expect(searchFor(shirt, 'maroon')).toEqual({
      kind: 'pick',
      colorId: 'burgundy',
      offered: true,
      typed: 'maroon',
    });
    expect(searchFor(garment('chinos'), 'Oat ')).toEqual({
      kind: 'pick',
      colorId: 'stone',
      offered: true,
      typed: 'Oat',
    });
  });

  it('never jumps to a different colour: an unusual one is still the one selected', () => {
    expect(searchFor(shirt, 'olive')).toEqual({ kind: 'pick', colorId: 'olive', offered: false });
  });

  it('treats a family word as a filter, even when it is also an alias', () => {
    const r = searchFor(garment('chinos'), 'brown');
    expect(r.kind).toBe('family');
    if (r.kind !== 'family') return;
    expect(r.word).toBe('brown');
    expect(r.matches.every((id) => pickerColors(garment('chinos')).includes(id))).toBe(true);
    expect(r.matches.length).toBeGreaterThan(0);
  });

  it('accepts plural family words and the US spelling', () => {
    expect(searchFor(shirt, 'Greys')).toMatchObject({ kind: 'family', word: 'grey' });
    expect(searchFor(shirt, 'gray')).toMatchObject({ kind: 'family', word: 'grey' });
  });

  it('offers the whole family as not usual when the garment has none of it', () => {
    expect(searchFor(shirt, 'yellow')).toEqual({
      kind: 'family',
      word: 'yellow',
      matches: [],
      others: FAMILY_WORDS['yellow'],
    });
    // Pick-only colours count as the garment's: forest is a formal-shirt colour you can pick
    expect(searchFor(shirt, 'green')).toMatchObject({ matches: ['forest'], others: [] });
  });

  it('falls back to part of a name among the garment’s colours, then to nothing', () => {
    // "pin" is in Pale Pink and in Forest's alias "pine green"
    expect(searchFor(shirt, 'pin')).toEqual({ kind: 'partial', matches: ['pale-pink', 'forest'] });
    expect(searchFor(shirt, 'chartreuse')).toEqual({ kind: 'none' });
    expect(searchFor(shirt, '  ')).toEqual({ kind: 'empty' });
  });

  it('has 13 family words, every one naming real colours, and every colour in at least one', () => {
    expect(Object.keys(FAMILY_WORDS)).toHaveLength(13);
    const ids = new Set(COLORS.map((c) => c.id));
    const covered = new Set(Object.values(FAMILY_WORDS).flat());
    for (const id of covered) expect.soft(ids.has(id), id).toBe(true);
    for (const id of ids) expect.soft(covered.has(id), id).toBe(true);
  });
});
