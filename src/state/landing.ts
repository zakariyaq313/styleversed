/**
 * The outfits on the landing: what the engine really suggests for an event. The first is the one on
 * a wide screen (canvas L4), and phones have the row (D81). They ship as data so the first paint
 * doesn't wait for a ranking; landing.test.ts asks the engine the same questions and fails if its
 * answers, its reason or the Classic stamp ever differ.
 */
import { EVENT_BY_ID } from '../data/occasions';
import { resolve, type OutfitIds, type ResolvedOutfit } from '../engine/resolve';

export const EXAMPLE: {
  readonly event: string;
  readonly ids: OutfitIds;
  readonly detail: string;
  readonly classic: boolean;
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
  classic: true,
};

export const EXAMPLE_OUTFIT: ResolvedOutfit = resolve(EXAMPLE.ids);

const ROW: readonly { event: string; ids: OutfitIds }[] = [
  EXAMPLE,
  {
    event: 'weekend',
    ids: {
      layer: null,
      top: ['crew-tee', 'ecru'],
      bottom: ['jeans', 'dark-wash'],
      footwear: ['leather-sneaker', 'optic-white'],
    },
  },
  {
    event: 'wedding',
    ids: {
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'light-blue'],
      bottom: null,
      footwear: ['oxford', 'espresso'],
    },
  },
];

/** A smart day, a casual one and a formal one, each opening its event's result. */
export const EXAMPLES = ROW.map(({ event, ids }) => ({
  event,
  name: EVENT_BY_ID.get(event)?.name ?? '',
  outfit: resolve(ids),
}));

/** "For the office:" and the reason after it; the screen sets the first part in bold. */
export function exampleCaption(): { event: string; reason: string } {
  const phrase = EVENT_BY_ID.get(EXAMPLE.event)?.phrase ?? '';
  return {
    event: `${phrase.charAt(0).toUpperCase()}${phrase.slice(1)}:`,
    reason: `${EXAMPLE.detail}.`,
  };
}
