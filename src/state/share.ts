/** What Share sends: the link to an outfit, and the name of the card's file. Pure. */
import type { OutfitIds } from '../engine/resolve';
import { writeFlow, type Flow } from './flow';

/**
 * The outfit is always written out, even the first suggestion, so the link still opens the same one
 * after a rule has changed. `page` is the address the app is open at.
 */
export const shareLink = (flow: Flow, outfit: OutfitIds, page: string): string =>
  new URL(writeFlow({ ...flow, screen: 'result', outfit }), page).href;

/** "styleversed-balanced-neutrals-olive-light-blue-mid-grey-espresso.png". */
export const cardFile = (name: string, { layer, top, bottom, footwear }: OutfitIds): string => {
  const colours = [layer, top, bottom, footwear].flatMap((piece) => piece?.[1] ?? []);
  return `${['styleversed', ...name.toLowerCase().split(' '), ...colours].join('-')}.png`;
};
