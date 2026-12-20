import { describe, expect, it } from 'vitest';
import { contrastBand, isTonal } from './metrics';
import { resolve, type PieceIds } from './resolve';
import type { EvalContext } from './rules';
import { strategyOf } from './strategies';

const outfit = (
  layer: PieceIds | null,
  top: PieceIds,
  bottom: PieceIds | null,
  footwear: PieceIds,
) => resolve({ layer, top, bottom, footwear });
const smart: EvalContext = { occasion: 'smart-casual' };
const name = (o: ReturnType<typeof outfit>, ctx = smart) => strategyOf(o, ctx).name;

describe('strategyOf: the specific names come first (owner decision, session 8)', () => {
  it('names the business-formal template Business Classic', () => {
    const o = outfit(['suit', 'charcoal'], ['dress-shirt', 'light-blue'], null, [
      'oxford',
      'black',
    ]);
    expect(strategyOf(o, { occasion: 'business-formal' })).toEqual({
      id: 'business-classic',
      name: 'Business Classic',
    });
  });

  it('names the whitelisted high-low Smart Casual High-Low, ahead of Denim Anchor', () => {
    const o = outfit(
      ['unstructured-blazer', 'navy'],
      ['ocbd', 'optic-white'],
      ['jeans', 'indigo-rinse'],
      ['leather-sneaker', 'optic-white'],
    );
    expect(name(o)).toBe('Smart Casual High-Low');
  });

  it('names denim under a neutral top Denim Anchor', () => {
    const o = outfit(
      null,
      ['ocbd', 'optic-white'],
      ['jeans', 'indigo-rinse'],
      ['chukka', 'chocolate'],
    );
    expect(name(o)).toBe('Denim Anchor');
  });

  it('names one accent among neutrals Colour Pop, whatever the contrast', () => {
    const o = outfit(
      ['chore-jacket', 'forest'],
      ['ocbd', 'optic-white'],
      ['chinos', 'stone'],
      ['leather-sneaker', 'optic-white'],
    );
    expect(name(o)).toBe('Colour Pop');
    const coral = outfit(
      null,
      ['dress-shirt', 'coral'],
      ['wool-trousers', 'navy'],
      ['derby', 'espresso'],
    );
    expect(contrastBand(coral.top.color, coral.bottom.color)).toBe('high');
    expect(name(coral, { occasion: 'business-casual' })).toBe('Colour Pop');
  });

  it('does not count a soft accent (pale pink) as a colour pop', () => {
    const o = outfit(
      null,
      ['dress-shirt', 'pale-pink'],
      ['wool-trousers', 'mid-grey'],
      ['derby', 'espresso'],
    );
    expect(strategyOf(o, { occasion: 'business-casual' }).id).not.toBe('colour-pop');
  });
});

describe('strategyOf: otherwise the top against the bottom (R2)', () => {
  it('High Contrast at ΔL ≥ 0.30', () => {
    const o = outfit(
      ['unstructured-blazer', 'navy'],
      ['ocbd', 'optic-white'],
      ['wool-trousers', 'mid-grey'],
      ['penny-loafer', 'tobacco'],
    );
    expect(name(o)).toBe('High Contrast');
  });

  it('Balanced Neutrals from 0.15 to 0.30', () => {
    const o = outfit(
      null,
      ['ocbd', 'optic-white'],
      ['chinos', 'khaki'],
      ['penny-loafer', 'saddle'],
    );
    expect(name(o)).toBe('Balanced Neutrals');
  });

  it('Soft Contrast below 0.15 when not tonal', () => {
    const o = outfit(
      ['unstructured-blazer', 'olive'],
      ['ocbd', 'optic-white'],
      ['chinos', 'stone'],
      ['suede-loafer', 'snuff'],
    );
    expect(isTonal(o)).toBe(false);
    expect(name(o)).toBe('Soft Contrast');
  });

  it('a tonal outfit that is not soft keeps its contrast name (R2 names only Soft outfits Tonal)', () => {
    const o = outfit(
      ['unstructured-blazer', 'slate'],
      ['ocbd', 'chambray'],
      ['jeans', 'indigo-rinse'],
      ['leather-sneaker', 'optic-white'],
    );
    expect(isTonal(o)).toBe(true);
    expect(contrastBand(o.top.color, o.bottom.color)).not.toBe('soft');
    expect(strategyOf(o, smart).id).not.toBe('tonal');
  });
});

describe('strategyOf: soft and tonal outfits are named by their family (R4)', () => {
  const soft = (o: ReturnType<typeof outfit>) => {
    expect(isTonal(o)).toBe(true);
    expect(contrastBand(o.top.color, o.bottom.color)).toBe('soft');
    return strategyOf(o, smart);
  };

  it('Tonal Navy for blues (with denim it would be Denim Anchor: navy is a neutral)', () => {
    const o = outfit(
      ['unstructured-blazer', 'slate'],
      ['crew-knit', 'navy'],
      ['wool-trousers', 'navy'],
      ['suede-loafer', 'chocolate'],
    );
    expect(soft(o)).toEqual({ id: 'tonal', name: 'Tonal Navy' });
  });

  it('Tonal Grey when every piece of clothing is achromatic', () => {
    const o = outfit(
      ['unstructured-blazer', 'charcoal'],
      ['crew-tee', 'optic-white'],
      ['wool-trousers', 'light-grey'],
      ['derby', 'black'],
    );
    expect(soft(o)).toEqual({ id: 'tonal', name: 'Tonal Grey' });
  });

  it('Tonal Earth for the warm family', () => {
    const o = outfit(
      ['chore-jacket', 'chocolate'],
      ['crew-knit', 'camel'],
      ['chinos', 'tan'],
      ['chukka', 'snuff'],
    );
    expect(soft(o)).toEqual({ id: 'tonal', name: 'Tonal Earth' });
  });
});
