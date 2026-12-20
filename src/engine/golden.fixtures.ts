/**
 * Golden fixtures from docs/styling-rules.md ("Golden fixtures"). They are the spec for the
 * gates and the weights. Keep them in step with that file.
 */
import type { Occasion } from '../data/occasions';
import type { OutfitIds } from './resolve';

export interface GoldenFixture {
  name: string;
  occasion: Occasion;
  ids: OutfitIds;
}

/** Must pass every gate and score above GOOD_THRESHOLD (score.ts). */
export const GOOD: readonly GoldenFixture[] = [
  {
    name: 'G1 navy blazer, white OCBD, mid-wash jeans, white sneakers',
    occasion: 'smart-casual',
    ids: {
      layer: ['unstructured-blazer', 'navy'],
      top: ['ocbd', 'optic-white'],
      bottom: ['jeans', 'mid-wash'],
      footwear: ['leather-sneaker', 'optic-white'],
    },
  },
  {
    name: 'G2 ecru tee, indigo jeans, espresso loafers',
    occasion: 'smart-casual',
    ids: {
      top: ['crew-tee', 'ecru'],
      bottom: ['jeans', 'indigo-rinse'],
      footwear: ['penny-loafer', 'espresso'],
    },
  },
  {
    name: 'G3 light-blue OCBD, khaki chinos, saddle loafers',
    occasion: 'smart-casual',
    ids: {
      top: ['ocbd', 'light-blue'],
      bottom: ['chinos', 'khaki'],
      footwear: ['penny-loafer', 'saddle'],
    },
  },
  {
    name: 'G4 charcoal sweater, stone chinos, oxblood loafers',
    occasion: 'smart-casual',
    ids: {
      top: ['crew-knit', 'charcoal'],
      bottom: ['chinos', 'stone'],
      footwear: ['penny-loafer', 'oxblood'],
    },
  },
  {
    name: 'G5 navy suit, white dress shirt, black Oxfords',
    occasion: 'business-formal',
    ids: {
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      footwear: ['oxford', 'black'],
    },
  },
  {
    name: 'G6 charcoal suit, light-blue dress shirt, black Oxfords',
    occasion: 'business-formal',
    ids: {
      layer: ['suit', 'charcoal'],
      top: ['dress-shirt', 'light-blue'],
      footwear: ['oxford', 'black'],
    },
  },
  {
    name: 'G7 coral dress shirt, sand wool trousers, chocolate Derbies',
    occasion: 'business-casual',
    ids: {
      top: ['dress-shirt', 'coral'],
      bottom: ['wool-trousers', 'sand'],
      footwear: ['derby', 'chocolate'],
    },
  },
  {
    name: 'G8 pale-pink dress shirt, mid-grey wool trousers, espresso Derbies',
    occasion: 'business-casual',
    ids: {
      top: ['dress-shirt', 'pale-pink'],
      bottom: ['wool-trousers', 'mid-grey'],
      footwear: ['derby', 'espresso'],
    },
  },
  {
    name: 'G9 mid-wash denim jacket, white tee, indigo jeans, white canvas sneakers',
    occasion: 'casual',
    ids: {
      layer: ['denim-jacket', 'mid-wash'],
      top: ['crew-tee', 'optic-white'],
      bottom: ['jeans', 'indigo-rinse'],
      footwear: ['canvas-sneaker', 'optic-white'],
    },
  },
  {
    name: 'G10 burgundy dress shirt, light-grey wool trousers, black Oxfords (the owner’s outfit)',
    occasion: 'business-casual',
    ids: {
      top: ['dress-shirt', 'burgundy'],
      bottom: ['wool-trousers', 'light-grey'],
      footwear: ['oxford', 'black'],
    },
  },
];

/** Must fail the named gate. */
export const BAD_GATED: readonly (GoldenFixture & { gate: string })[] = [
  {
    name: 'B2 burgundy chinos, rust tee',
    occasion: 'any',
    gate: 'two-accents',
    ids: {
      top: ['crew-tee', 'rust'],
      bottom: ['chinos', 'burgundy'],
      footwear: ['leather-sneaker', 'optic-white'],
    },
  },
  {
    name: 'B4 mustard tee, forest chinos, oxblood loafers',
    occasion: 'any',
    gate: 'two-accents',
    ids: {
      top: ['crew-tee', 'mustard'],
      bottom: ['chinos', 'forest'],
      footwear: ['penny-loafer', 'oxblood'],
    },
  },
  {
    name: 'B5 sport coat over sweatpants',
    occasion: 'any',
    gate: 'veto:tailoring-with-athletic',
    ids: {
      layer: ['sport-coat', 'navy'],
      top: ['crew-tee', 'optic-white'],
      bottom: ['sweatpants', 'light-grey'],
      footwear: ['running-sneaker', 'optic-white'],
    },
  },
  {
    name: 'B6 navy suit, white dress shirt, saddle Oxfords',
    occasion: 'business-formal',
    gate: 'light-shoe-dark-tailoring',
    ids: {
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      footwear: ['oxford', 'saddle'],
    },
  },
  {
    name: 'B7 black suit, white dress shirt, espresso Oxfords',
    occasion: 'business-formal',
    gate: 'brown-with-black-tailoring',
    ids: {
      layer: ['suit', 'black'],
      top: ['dress-shirt', 'optic-white'],
      footwear: ['oxford', 'espresso'],
    },
  },
  {
    name: 'B8 mid-wash denim jacket over mid-wash jeans',
    occasion: 'casual',
    gate: 'double-denim-gap',
    ids: {
      layer: ['denim-jacket', 'mid-wash'],
      top: ['crew-tee', 'optic-white'],
      bottom: ['jeans', 'mid-wash'],
      footwear: ['canvas-sneaker', 'optic-white'],
    },
  },
  {
    name: 'B9 navy suit with canvas sneakers',
    occasion: 'any',
    gate: 'veto:suit-with-canvas-sneaker',
    ids: {
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      footwear: ['canvas-sneaker', 'optic-white'],
    },
  },
];

/** Pass the gates but must score below GOOD_THRESHOLD (score.ts). */
export const BAD_SCORED: readonly GoldenFixture[] = [
  {
    name: 'B1 khaki chinos, black loafers',
    occasion: 'smart-casual',
    ids: {
      top: ['ocbd', 'optic-white'],
      bottom: ['chinos', 'khaki'],
      footwear: ['penny-loafer', 'black'],
    },
  },
  {
    name: 'B3 stone chinos, black loafers, black chore jacket',
    occasion: 'casual',
    ids: {
      layer: ['chore-jacket', 'black'],
      top: ['crew-tee', 'optic-white'],
      bottom: ['chinos', 'stone'],
      footwear: ['penny-loafer', 'black'],
    },
  },
];
