import { describe, expect, it } from 'vitest';
import { COLOR_BY_ID } from '../data/colors.ts';
import type { ColorId, FabricColor } from '../data/colors.ts';
import {
  clothing,
  colorDistance,
  contrastBand,
  isRare,
  isTonal,
  isChromatic,
  outfitLevel,
  pieceRange,
  rangeGap,
  sameHueFamily,
} from './metrics.ts';
import { resolve } from './resolve.ts';

const c = (id: ColorId): FabricColor => {
  const color = COLOR_BY_ID.get(id);
  if (!color) throw new Error(id);
  return color;
};

describe('colour metrics', () => {
  it('calls C ≥ 0.02 chromatic', () => {
    expect(isChromatic(c('navy'))).toBe(true);
    expect(isChromatic(c('charcoal'))).toBe(false);
    expect(isChromatic(c('optic-white'))).toBe(false);
  });

  it('groups hues within 25°, keeps achromatic colours together, and wraps around 0°', () => {
    expect(sameHueFamily(c('camel'), c('khaki'))).toBe(true); // 60° vs 79°
    expect(sameHueFamily(c('olive'), c('stone'))).toBe(false); // 116° vs 89°
    expect(sameHueFamily(c('charcoal'), c('optic-white'))).toBe(true);
    expect(sameHueFamily(c('navy'), c('charcoal'))).toBe(false);
    expect(sameHueFamily(c('pale-pink'), c('aubergine'))).toBe(true); // 5° vs 344°
  });

  it('bands top-to-bottom contrast at 0.15 and 0.30', () => {
    expect(contrastBand(c('optic-white'), c('navy'))).toBe('high');
    expect(contrastBand(c('optic-white'), c('camel'))).toBe('high'); // ΔL 0.319
    expect(contrastBand(c('light-blue'), c('mid-grey'))).toBe('balanced'); // 0.275
    expect(contrastBand(c('coral'), c('sand'))).toBe('soft'); // 0.079
  });
});

describe('clothing', () => {
  it('lists layer, top and bottom, counting a suit for both slots', () => {
    const suit = resolve({
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      footwear: ['oxford', 'black'],
    });
    expect(clothing(suit).map((p) => p.slot)).toEqual(['layer', 'top', 'bottom']);
    const open = resolve({
      top: ['crew-tee', 'ecru'],
      bottom: ['jeans', 'indigo-rinse'],
      footwear: ['penny-loafer', 'espresso'],
    });
    expect(clothing(open).map((p) => p.slot)).toEqual(['top', 'bottom']);
  });
});

describe('formality', () => {
  const piece = (g: string, col: string) =>
    resolve({ top: ['ocbd', 'optic-white'], bottom: ['chinos', 'stone'], footwear: [g, col] })
      .footwear;

  it('drops a colour outside peakColors one level below the garment max', () => {
    expect(pieceRange(piece('oxford', 'black'))).toEqual({ min: 4, max: 5 });
    expect(pieceRange(piece('oxford', 'cognac'))).toEqual({ min: 4, max: 4 });
    expect(pieceRange(piece('chukka', 'sand'))).toEqual({ min: 2, max: 3 });
    expect(pieceRange(piece('penny-loafer', 'tan'))).toEqual({ min: 3, max: 4 });
  });

  it('measures the gap between two ranges, zero when they overlap', () => {
    expect(rangeGap({ min: 1, max: 2 }, { min: 3, max: 4 })).toBe(1);
    expect(rangeGap({ min: 1, max: 1 }, { min: 4, max: 5 })).toBe(3);
    expect(rangeGap({ min: 2, max: 4 }, { min: 3, max: 5 })).toBe(0);
  });

  it('puts the outfit at the median of each piece’s level nearest the target, nudged by colour', () => {
    const suit = resolve({
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      footwear: ['oxford', 'black'],
    });
    expect(outfitLevel(suit, 'business-formal')).toEqual({ base: 5, nudged: 5 });
    const casual = resolve({
      layer: ['chore-jacket', 'navy'],
      top: ['crew-tee', 'ecru'],
      bottom: ['jeans', 'indigo-rinse'],
      footwear: ['penny-loafer', 'espresso'],
    });
    expect(outfitLevel(casual, 'casual')).toEqual({ base: 2, nudged: 2.25 });
  });

  it('uses the pieces’ own midpoints when there is no event', () => {
    const o = resolve({
      top: ['ocbd', 'optic-white'],
      bottom: ['wool-trousers', 'mid-grey'],
      footwear: ['derby', 'espresso'],
    });
    expect(outfitLevel(o, 'any').base).toBe(4);
  });
});

describe('outfit measures', () => {
  it('measures colour distance as deltaEOK', () => {
    expect(colorDistance(c('ecru'), c('stone'))).toBeCloseTo(0.052, 3);
    expect(colorDistance(c('navy'), c('navy'))).toBe(0);
  });

  it('calls an outfit Tonal when its clothing is one hue family spanning ΔL ≥ 0.25 (R4)', () => {
    const outfit = (top: string, bottom: string) =>
      resolve({
        top: ['ocbd', top],
        bottom: ['chinos', bottom],
        footwear: ['penny-loafer', 'espresso'],
      });
    expect(isTonal(outfit('sky-blue', 'navy'))).toBe(true); // 254° vs 266°, ΔL 0.507
    expect(isTonal(outfit('optic-white', 'charcoal'))).toBe(true); // both achromatic
    expect(isTonal(outfit('ecru', 'stone'))).toBe(false); // one family, but ΔL 0.052
    expect(isTonal(outfit('optic-white', 'navy'))).toBe(false); // achromatic vs chromatic
  });

  it('marks a piece rare when its colour is in the garment’s rareColors', () => {
    const o = resolve({
      top: ['dress-shirt', 'coral'],
      bottom: ['chinos', 'stone'],
      footwear: ['penny-loafer', 'black'],
    });
    expect([o.top, o.bottom, o.footwear].map(isRare)).toEqual([true, false, true]);
  });
});
