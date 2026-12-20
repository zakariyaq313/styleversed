/**
 * The outfit on the landing (canvas L4): what the engine really suggests for drinks with friends.
 * It ships as data so the first paint doesn't wait for a ranking; landing.test.ts asks the engine
 * the same question and fails if its answer, its reason or the Classic stamp ever differs.
 */
import { EVENT_BY_ID } from '../data/occasions';
import { resolve, type OutfitIds, type ResolvedOutfit } from '../engine/resolve';

export const EXAMPLE: {
  readonly event: string;
  readonly ids: OutfitIds;
  readonly detail: string;
  readonly classic: boolean;
} = {
  event: 'drinks',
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

/** "For drinks with friends:" and the reason after it; the screen sets the first part in bold. */
export function exampleCaption(): { event: string; reason: string } {
  const phrase = EVENT_BY_ID.get(EXAMPLE.event)?.phrase ?? '';
  return {
    event: `${phrase.charAt(0).toUpperCase()}${phrase.slice(1)}:`,
    reason: `${EXAMPLE.detail}.`,
  };
}
