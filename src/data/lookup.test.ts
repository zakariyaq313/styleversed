import { describe, expect, it } from 'vitest';
import { GARMENTS, pickerColors } from './garments.ts';
import type { GarmentDef } from './garments.ts';
import { srgbToOklch, hexToSrgb } from '../color/convert.ts';
import { findColorFor, nearestColorFor, searchColors } from './lookup.ts';

const garment = (id: string): GarmentDef => {
  const g = GARMENTS.find((x) => x.id === id);
  if (!g) throw new Error(id);
  return g;
};

describe('searchColors', () => {
  it('puts an exact name or alias first, then the rest of its shopper family', () => {
    const results = searchColors('brown');
    expect(results[0]).toBe('chocolate'); // "brown" is chocolate's alias
    expect(results).toContain('tan');
    expect(results).toContain('espresso');
    expect(new Set(results).size).toBe(results.length);
  });

  it('lists a whole family for a family word', () => {
    expect(searchColors('green')).toEqual(['olive', 'moss', 'sage', 'forest', 'teal', 'petrol']);
  });

  it('finds nothing for an unknown word', () => {
    expect(searchColors('chartreuse')).toEqual([]);
  });
});

describe('nearestColorFor ("Can’t find your colour?")', () => {
  const any = (hex: string) => srgbToOklch(hexToSrgb(hex));

  it('judges a colour picked freely as the nearest one the garment is sold in', () => {
    // A wine formal shirt, slightly redder than the library's burgundy
    expect(nearestColorFor(garment('dress-shirt'), any('#6b2337'))).toBe('burgundy');
    expect(nearestColorFor(garment('chinos'), any('#c8b48c'))).toBe('sand');
  });

  it('never answers with a colour the garment isn’t sold in', () => {
    for (const g of GARMENTS) {
      expect.soft(pickerColors(g), g.id).toContain(nearestColorFor(g, any('#3366cc')));
    }
  });
});

describe('findColorFor', () => {
  it('returns the colour itself when the garment comes in it', () => {
    expect(findColorFor(garment('dress-shirt'), 'burgundy')).toEqual({
      colorId: 'burgundy',
      exact: true,
    });
  });

  it('falls back to the nearest colour the garment comes in (D27)', () => {
    expect(findColorFor(garment('penny-loafer'), 'burgundy')).toEqual({
      colorId: 'oxblood',
      exact: false,
    });
  });

  it('always answers with a colour the picker offers for that garment', () => {
    for (const g of GARMENTS) {
      const found = findColorFor(g, 'red');
      expect.soft(found && pickerColors(g), g.id).toContain(found?.colorId);
    }
  });

  it('returns undefined for a name it doesn’t know', () => {
    expect(findColorFor(garment('derby'), 'chartreuse')).toBeUndefined();
  });
});
