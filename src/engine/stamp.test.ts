import { describe, expect, it } from 'vitest';
import { resolve, type OutfitIds } from './resolve';
import type { EvalContext } from './rules';
import { scoreOutfit } from './score';
import { stampOf } from './stamp';

const ANY: EvalContext = { occasion: 'any' };
const WEEKEND: EvalContext = { occasion: 'casual', event: 'weekend' };
const FAMILY: EvalContext = { occasion: 'casual', event: 'family' };

const stamp = (ids: OutfitIds, ctx = ANY) => stampOf(scoreOutfit(resolve(ids), ctx), ctx);

const SUIT: OutfitIds = {
  layer: ['suit', 'navy'],
  top: ['dress-shirt', 'light-blue'],
  footwear: ['oxford', 'espresso'],
};
const SEPARATES: OutfitIds = {
  layer: ['sport-coat', 'navy'],
  top: ['ocbd', 'light-blue'],
  bottom: ['wool-trousers', 'mid-grey'],
  footwear: ['oxford', 'black'],
};
const TEE: OutfitIds = {
  layer: null,
  top: ['crew-tee', 'optic-white'],
  bottom: ['jeans', 'dark-wash'],
  footwear: ['leather-sneaker', 'optic-white'],
};
const SHIRT: OutfitIds = {
  layer: null,
  top: ['ocbd', 'light-blue'],
  bottom: ['chinos', 'stone'],
  footwear: ['suede-loafer', 'tobacco'],
};

describe('Classic: every piece of clothing is in a classic pairing', () => {
  it('stamps a suit, separates, and a shirt with grey trousers', () => {
    expect(stamp(SUIT)).toBe('classic');
    expect(stamp(SEPARATES)).toBe('classic');
    expect(stamp({ ...SEPARATES, layer: null })).toBe('classic');
  });

  it('is not earned by one pairing while another piece is outside it', () => {
    expect(stamp({ ...SEPARATES, top: ['crew-knit', 'camel'] })).toBeNull();
    expect(
      stamp({
        layer: ['sport-coat', 'burgundy'],
        top: ['ocbd', 'light-blue'],
        bottom: ['wool-trousers', 'charcoal'],
        footwear: ['chelsea-boot', 'black'],
      }),
    ).toBeNull();
    expect(stamp({ ...SUIT, top: ['dress-shirt', 'coral'] })).toBeNull();
  });

  it('counts a blazer with jeans when the shirt belongs too', () => {
    expect(
      stamp({
        layer: ['unstructured-blazer', 'navy'],
        top: ['ocbd', 'optic-white'],
        bottom: ['jeans', 'mid-wash'],
        footwear: ['leather-sneaker', 'optic-white'],
      }),
    ).toBe('classic');
  });
});

describe('Effortless: one of the two casual classics, without a jacket', () => {
  it.each(['optic-white', 'ecru', 'cream'])('stamps a T-shirt in %s with blue jeans', (color) => {
    expect(stamp({ ...TEE, top: ['crew-tee', color] }, WEEKEND)).toBe('effortless');
  });

  it('wants the T-shirt white and the jeans blue', () => {
    expect(stamp({ ...TEE, top: ['crew-tee', 'olive'] }, WEEKEND)).toBeNull();
    expect(stamp({ ...TEE, bottom: ['jeans', 'washed-black'] }, WEEKEND)).toBeNull();
  });

  it('stamps a white or light blue casual shirt, light chinos and brown loafers', () => {
    expect(stamp(SHIRT, FAMILY)).toBe('effortless');
    expect(stamp({ ...SHIRT, top: ['ocbd', 'optic-white'] }, FAMILY)).toBe('effortless');
    expect(stamp({ ...SHIRT, top: ['ocbd', 'pale-pink'] }, FAMILY)).toBeNull();
    expect(stamp({ ...SHIRT, bottom: ['chinos', 'olive'] }, FAMILY)).toBeNull();
    expect(stamp({ ...SHIRT, footwear: ['suede-loafer', 'navy'] }, FAMILY)).toBeNull();
  });

  it('is gone with a jacket on top', () => {
    expect(stamp({ ...TEE, layer: ['bomber', 'olive'] }, WEEKEND)).toBeNull();
    expect(stamp({ ...SHIRT, layer: ['chore-jacket', 'olive'] }, FAMILY)).toBeNull();
  });

  it('needs an event its clothes suit, whatever the look', () => {
    expect(stamp(TEE, { occasion: 'business-formal', event: 'interview' })).toBeNull();
    const rugged = { jacket: 'either', avoid: [], look: 'rugged', colour: 'any', weather: 'any' };
    expect(stamp(TEE, { ...WEEKEND, prefs: rugged } as EvalContext)).toBe('effortless');
  });
});
