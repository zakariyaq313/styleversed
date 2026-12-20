import { describe, expect, it } from 'vitest';
import type { Occasion } from '../data/occasions.ts';
import { failedGates } from './gates.ts';
import { compareRanked } from './rank.ts';
import { scoreOutfit } from './score.ts';
import type { Scored } from './score.ts';
import { resolve } from './resolve.ts';
import type { OutfitIds, PieceIds } from './resolve.ts';
import { DEFAULT_STYLE_OPTIONS } from './rules.ts';
import type { EvalContext, StyleOptions } from './rules.ts';

/** "≈" in styling-rules.md: within this many points. */
const ABOUT_EQUAL = 0.5;

const outfit = (
  top: PieceIds,
  bottom: PieceIds,
  footwear: PieceIds,
  layer: PieceIds | null = null,
): OutfitIds => ({ layer, top, bottom, footwear });

interface RankingTest {
  name: string;
  occasion: Occasion;
  options?: Partial<StyleOptions>;
  /**
   * Best first. Outfits in one inner list are "≈" (in an `either` list, in any order); every
   * outfit ranks above each outfit in the next list.
   */
  order: readonly (readonly OutfitIds[] | { either: readonly OutfitIds[] })[];
  /** Candidates the rules remove before ranking. */
  gated?: readonly OutfitIds[];
}

const whiteDressShirt: PieceIds = ['dress-shirt', 'optic-white'];
const whiteOcbd: PieceIds = ['ocbd', 'optic-white'];
const espressoDerby: PieceIds = ['derby', 'espresso'];
const shoesWith = (top: PieceIds, bottom: PieceIds) => (shoe: PieceIds) =>
  outfit(top, bottom, shoe);

// styling-rules.md, "Ranking tests". Pieces the table leaves open are fixed to the plainest choice.
const TESTS: readonly RankingTest[] = (() => {
  const t1 = (bottom: PieceIds) => outfit(['dress-shirt', 'coral'], bottom, espressoDerby);
  const t2 = (bottom: PieceIds) => outfit(whiteOcbd, bottom, espressoDerby);
  const t3 = shoesWith(whiteDressShirt, ['wool-trousers', 'mid-grey']);
  const t4 = shoesWith(whiteDressShirt, ['wool-trousers', 'charcoal']);
  const t5 = shoesWith(whiteDressShirt, ['wool-trousers', 'navy']);
  const t6 = shoesWith(whiteOcbd, ['chinos', 'khaki']);
  const t7 = shoesWith(whiteOcbd, ['jeans', 'indigo-rinse']);
  const t8 = (bottom: string) =>
    outfit(whiteOcbd, ['wool-trousers', bottom], espressoDerby, ['sport-coat', 'navy']);
  const t11 = shoesWith(['dress-shirt', 'burgundy'], ['wool-trousers', 'light-grey']);
  const t9 = (bottom: string) =>
    outfit(['ocbd', 'light-blue'], ['chinos', bottom], ['penny-loafer', 'espresso']);
  return [
    {
      name: '1 coral dress shirt, choose bottom',
      occasion: 'business-casual',
      order: [
        [t1(['wool-trousers', 'navy'])],
        [t1(['wool-trousers', 'mid-grey'])],
        { either: [t1(['chinos', 'stone']), t1(['chinos', 'olive'])] },
      ],
    },
    {
      name: '2 white OCBD, choose bottom',
      occasion: 'business-casual',
      order: [
        [t2(['wool-trousers', 'mid-grey']), t2(['wool-trousers', 'navy'])],
        [t2(['chinos', 'stone'])],
        [t2(['chinos', 'olive'])],
        [t2(['chinos', 'burgundy'])],
      ],
    },
    {
      name: '3 mid-grey wool trousers, choose shoes',
      occasion: 'business-casual',
      order: [
        [t3(['derby', 'espresso'])],
        [t3(['derby', 'oxblood']), t3(['derby', 'black'])],
        [t3(['penny-loafer', 'saddle'])],
      ],
    },
    {
      name: '4 charcoal wool trousers at level 5, choose shoes',
      occasion: 'business-formal',
      order: [[t4(['oxford', 'black'])], [t4(['oxford', 'espresso'])], [t4(['oxford', 'oxblood'])]],
      gated: [t4(['oxford', 'saddle'])],
    },
    {
      name: '5 navy wool trousers, choose shoes (Continental)',
      occasion: 'business-casual',
      order: [[t5(['derby', 'espresso'])], [t5(['derby', 'oxblood'])], [t5(['derby', 'black'])]],
      gated: [t5(['derby', 'saddle'])],
    },
    {
      name: '5 navy wool trousers, choose shoes (English)',
      occasion: 'business-casual',
      options: { shoeSchool: 'english' },
      order: [[t5(['derby', 'black'])], [t5(['derby', 'espresso'])]],
    },
    {
      name: '6 khaki chinos, choose shoes',
      occasion: 'smart-casual',
      order: [
        [t6(['penny-loafer', 'saddle']), t6(['penny-loafer', 'tobacco'])],
        [t6(['penny-loafer', 'espresso'])],
        [t6(['leather-sneaker', 'optic-white'])],
        [t6(['penny-loafer', 'black'])],
      ],
    },
    {
      name: '7 indigo jeans, choose shoes',
      occasion: 'smart-casual',
      order: [
        [
          t7(['penny-loafer', 'espresso']),
          t7(['penny-loafer', 'oxblood']),
          t7(['leather-sneaker', 'optic-white']),
        ],
        [t7(['penny-loafer', 'saddle'])],
        [t7(['penny-loafer', 'black'])],
      ],
    },
    {
      name: '8 navy sport coat and white OCBD, choose bottom',
      occasion: 'business-casual',
      order: [[t8('mid-grey')], [t8('charcoal')], [t8('stone')], [t8('navy')]],
    },
    {
      name: '9 light-blue OCBD and espresso loafers, choose bottom',
      occasion: 'any',
      order: [[t9('navy')], [t9('burgundy')]],
    },
    {
      name: '11 burgundy dress shirt and light-grey wool trousers, choose shoes',
      occasion: 'business-casual',
      order: [
        [t11(['oxford', 'espresso']), t11(['oxford', 'chocolate'])],
        [t11(['oxford', 'black'])],
      ],
    },
    {
      name: '10 wool trousers and Derbies over jeans and loafers',
      occasion: 'business-casual',
      order: [
        [outfit(whiteOcbd, ['wool-trousers', 'mid-grey'], espressoDerby)],
        [outfit(whiteOcbd, ['jeans', 'indigo-rinse'], ['penny-loafer', 'espresso'])],
      ],
    },
  ];
})();

const label = (s: Scored) => `${s.outfit.key} (${s.score.toFixed(2)})`;

describe('ranking tests', () => {
  it.each(TESTS.map((t) => [t.name, t] as const))('%s', (_n, t) => {
    const ctx: EvalContext = {
      occasion: t.occasion,
      options: { ...DEFAULT_STYLE_OPTIONS, ...t.options },
    };
    const score = (ids: OutfitIds): Scored => {
      const o = resolve(ids);
      expect(failedGates(o, ctx), o.key).toEqual([]);
      return scoreOutfit(o, ctx);
    };
    const groups = t.order.map((g) => ('either' in g ? g.either : g).map(score));

    groups.forEach((group, i) => {
      const scores = group.map((s) => s.score);
      const either = t.order[i] !== undefined && 'either' in t.order[i];
      if (!either) {
        expect(
          Math.max(...scores) - Math.min(...scores),
          group.map(label).join(' vs '),
        ).toBeLessThanOrEqual(ABOUT_EQUAL);
      }
      for (const a of group) {
        for (const b of groups[i + 1] ?? []) {
          expect(compareRanked(a, b), `${label(a)} should rank above ${label(b)}`).toBeLessThan(0);
        }
      }
    });

    for (const ids of t.gated ?? []) {
      expect(failedGates(resolve(ids), ctx)).not.toEqual([]);
    }
  });
});

describe('tie-break', () => {
  const scored = (ids: OutfitIds): Scored => ({
    ...scoreOutfit(resolve(ids), { occasion: 'any' }),
    score: 0,
  });

  it('puts non-tonal before tonal', () => {
    const tonal = scored(
      outfit(['ocbd', 'sky-blue'], ['chinos', 'navy'], ['penny-loafer', 'espresso']),
    );
    const contrast = scored(
      outfit(['ocbd', 'optic-white'], ['chinos', 'navy'], ['penny-loafer', 'espresso']),
    );
    expect(compareRanked(contrast, tonal)).toBeLessThan(0);
  });

  it('then the darker shoe, then fewer rare colours, then library order', () => {
    const shoe = (colour: string) =>
      scored(outfit(['ocbd', 'optic-white'], ['chinos', 'navy'], ['penny-loafer', colour]));
    expect(compareRanked(shoe('espresso'), shoe('chocolate'))).toBeLessThan(0);
    const bottom = (colour: string) =>
      scored(outfit(['ocbd', 'optic-white'], ['chinos', colour], ['penny-loafer', 'espresso']));
    expect(compareRanked(bottom('stone'), bottom('taupe'))).toBeLessThan(0); // taupe is rare
    expect(compareRanked(bottom('stone'), bottom('olive'))).toBeLessThan(0); // library order
  });

  it('is a total order: only the same outfit compares equal', () => {
    const a = scored(
      outfit(['ocbd', 'optic-white'], ['chinos', 'navy'], ['penny-loafer', 'espresso']),
    );
    expect(compareRanked(a, { ...a })).toBe(0);
  });
});
