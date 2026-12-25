/**
 * The outfits on the landing: what the engine really suggests for an event. The first is the one on
 * a wide screen (canvas L4), and phones turn through all five (D91). They ship as data so the first paint
 * doesn't wait for a ranking; landing.test.ts asks the engine the same questions and fails if its
 * answers or its reason ever differ.
 */
import { EVENT_BY_ID } from '../data/occasions';
import { resolve, type OutfitIds, type ResolvedOutfit } from '../engine/resolve';

export const EXAMPLE: {
  readonly event: string;
  readonly ids: OutfitIds;
  readonly detail: string;
} = {
  event: 'office',
  ids: {
    layer: ['unstructured-blazer', 'olive'],
    top: ['ocbd', 'light-blue'],
    bottom: ['wool-trousers', 'mid-grey'],
    footwear: ['penny-loafer', 'espresso'],
  },
  detail:
    'a light blue casual shirt a step lighter than the mid grey formal trousers, under an olive soft blazer',
};

export const EXAMPLE_OUTFIT: ResolvedOutfit = resolve(EXAMPLE.ids);

interface Day {
  event: string;
  word: string;
  ids: OutfitIds;
}

const [FIRST, ...OTHERS]: readonly [Day, ...Day[]] = [
  { event: EXAMPLE.event, word: 'Office', ids: EXAMPLE.ids },
  {
    event: 'weekend',
    word: 'Weekend',
    ids: {
      layer: null,
      top: ['crew-tee', 'ecru'],
      bottom: ['jeans', 'dark-wash'],
      footwear: ['leather-sneaker', 'optic-white'],
    },
  },
  {
    event: 'wedding',
    word: 'Wedding',
    ids: {
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'light-blue'],
      bottom: null,
      footwear: ['oxford', 'espresso'],
    },
  },
  {
    event: 'dinner',
    word: 'Dinner',
    ids: {
      layer: ['unstructured-blazer', 'navy'],
      top: ['crew-knit', 'camel'],
      bottom: ['chinos', 'light-grey'],
      footwear: ['penny-loafer', 'espresso'],
    },
  },
  {
    event: 'travel',
    word: 'Travel',
    ids: {
      layer: ['bomber', 'olive'],
      top: ['crew-tee', 'optic-white'],
      bottom: ['jeans', 'dark-wash'],
      footwear: ['leather-sneaker', 'optic-white'],
    },
  },
];

const example = ({ event, word, ids }: Day) => ({
  event,
  word,
  name: EVENT_BY_ID.get(event)?.name ?? '',
  outfit: resolve(ids),
});

type Example = ReturnType<typeof example>;

/** Five different days, each with its word for the phone's cover, and opening its event's result. */
export const EXAMPLES: readonly [Example, ...Example[]] = [example(FIRST), ...OTHERS.map(example)];

/** "For the office:" and the reason after it; the screen sets the first part in bold. */
export function exampleCaption(): { event: string; reason: string } {
  const phrase = EVENT_BY_ID.get(EXAMPLE.event)?.phrase ?? '';
  return {
    event: `${phrase.charAt(0).toUpperCase()}${phrase.slice(1)}:`,
    reason: `${EXAMPLE.detail}.`,
  };
}
