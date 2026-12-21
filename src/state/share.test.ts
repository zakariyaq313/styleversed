import { describe, expect, it } from 'vitest';
import type { OutfitIds } from '../engine/resolve';
import { readFlow, START, type Flow } from './flow';
import { cardFile, shareLink } from './share';

const DENIM: OutfitIds = {
  layer: null,
  top: ['ocbd', 'optic-white'],
  bottom: ['jeans', 'indigo-rinse'],
  footwear: ['leather-sneaker', 'optic-white'],
};
const SUIT: OutfitIds = { ...DENIM, layer: ['suit', 'navy'], bottom: null };

describe('sharing an outfit', () => {
  it('links to the exact outfit, even when it is the first suggestion', () => {
    const flow: Flow = { ...START, screen: 'result', event: 'friends' };
    const link = shareLink(flow, DENIM, 'https://example.com/styleversed/next.html?s=result');
    expect(link).toMatch(
      /^https:\/\/example\.com\/styleversed\/next\.html\?s=result&ev=friends&o=/,
    );
    expect(readFlow(new URL(link).search)).toEqual({ ...flow, outfit: DENIM });
  });

  it('keeps the options and the pieces it was built around', () => {
    const flow: Flow = {
      ...START,
      screen: 'result',
      tool: 'complete',
      event: 'office',
      pieces: { layer: ['suit', 'navy'] },
      style: { shoeSchool: 'english', temperatureMatched: true },
    };
    const link = shareLink(flow, SUIT, 'https://example.com/');
    expect(readFlow(new URL(link).search)).toEqual({ ...flow, outfit: SUIT });
  });

  it('names the file after the outfit and its colours', () => {
    expect(cardFile('Balanced Neutrals', DENIM)).toBe(
      'styleversed-balanced-neutrals-optic-white-indigo-rinse-optic-white.png',
    );
    expect(cardFile('Smart Casual High-Low', SUIT)).toBe(
      'styleversed-smart-casual-high-low-navy-optic-white-optic-white.png',
    );
  });
});
