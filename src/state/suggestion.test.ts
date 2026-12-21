import { describe, expect, it } from 'vitest';
import { GARMENTS } from '../data/garments';
import { resolve, type OutfitIds } from '../engine/resolve';
import { createService, type Worn } from '../engine/service';
import { askOf, START, type Flow } from './flow';
import { NO_PREFERENCE } from './how';
import {
  inColour,
  nearestPick,
  objectionTitle,
  optionsOf,
  rankingText,
  reasonParts,
  rowsOf,
  spoken,
  summaryText,
  withPiece,
} from './suggestion';

const friends: Flow = { ...START, screen: 'result', event: 'friends' };
const OLIVE: OutfitIds = {
  layer: ['unstructured-blazer', 'olive'],
  top: ['ocbd', 'light-blue'],
  bottom: ['wool-trousers', 'mid-grey'],
  footwear: ['penny-loafer', 'espresso'],
};
const SUIT: OutfitIds = { ...OLIVE, layer: ['suit', 'navy'], bottom: null };
const wear = (outfit: OutfitIds, flow = friends) => {
  const ask = askOf(flow);
  if (!ask) throw new Error('no event');
  const reply = createService().handle({ id: 1, kind: 'wear', outfit, ctx: ask.ctx });
  if (reply.kind !== 'wear') throw new Error(reply.kind);
  return reply;
};
const garment = (id: string) => {
  const g = GARMENTS.find((x) => x.id === id);
  if (!g) throw new Error(id);
  return g;
};

describe('what the result says', () => {
  it('sums up where and how in one line', () => {
    expect(summaryText(friends)).toBe('Meeting friends');
    const how = { ...NO_PREFERENCE, look: 'rugged', avoid: ['pink-red'] } as const;
    expect(summaryText({ ...friends, how })).toBe(
      'Meeting friends · Rugged look · No reds or pinks',
    );
    expect(summaryText({ ...friends, event: 'wedding', time: 'evening' })).toMatch(
      / · In the evening$/,
    );
  });

  it('names the event in the reason and while ranking, and neither without one', () => {
    const { worn } = wear(OLIVE);
    expect(reasonParts(worn, 'friends')).toEqual({
      lead: 'Easy contrast for meeting friends:',
      rest: 'a light blue casual shirt a step lighter than the mid grey formal trousers, under an olive soft blazer.',
    });
    expect(reasonParts(worn, 'none').lead).toBe('Easy contrast:');
    expect(rankingText('office')).toBe('Ranking for the office…');
    expect(rankingText('none')).toBe('Ranking…');
  });

  it('lists the pieces outside in, a suit once, and no jacket as a row', () => {
    expect(rowsOf(resolve(OLIVE)).map((r) => [r.label, r.name])).toEqual([
      ['Jacket', 'Olive soft blazer'],
      ['Top', 'Light blue casual shirt'],
      ['Bottom', 'Mid grey formal trousers'],
      ['Shoes', 'Espresso leather loafers'],
    ]);
    expect(rowsOf(resolve(SUIT)).map((r) => r.label)).toEqual(['Suit', 'Top', 'Shoes']);
    const [none] = rowsOf(resolve({ ...OLIVE, layer: null }));
    expect(none).toEqual({ slot: 'layer', label: 'Jacket', name: 'No jacket', color: null });
  });

  it('says the outfit aloud, or what to look at', () => {
    const fine = wear(OLIVE);
    expect(spoken(fine.worn, null, 'Outfit 1 of 6.')).toBe(
      'Balanced Neutrals: Olive soft blazer, light blue casual shirt, mid grey formal trousers, espresso leather loafers. Outfit 1 of 6.',
    );
    const odd = wear({ ...OLIVE, bottom: ['sweatpants', 'mid-grey'] });
    expect(odd.issues.length).toBeGreaterThan(0);
    expect(spoken(odd.worn, 'Not for the office.')).toMatch(
      /^Not for the office\. Olive soft blazer/,
    );
    expect(objectionTitle(1)).toBe('One thing to look at.');
    expect(objectionTitle(7)).toBe('Seven things to look at.');
  });
});

describe('changing a piece', () => {
  it('changes that piece and nothing else', () => {
    const changed = withPiece(OLIVE, 'footwear', ['derby', 'tobacco']);
    expect(changed).toEqual({ ...OLIVE, footwear: ['derby', 'tobacco'] });
    expect(withPiece(OLIVE, 'layer', null)).toEqual({ ...OLIVE, layer: null });
  });

  it('a suit takes over the trousers, and leaves its own behind when it goes', () => {
    expect(withPiece(OLIVE, 'layer', ['suit', 'navy'])).toEqual(SUIT);
    expect(withPiece(SUIT, 'layer', ['suit', 'charcoal']).bottom).toBeNull();
    expect(withPiece(SUIT, 'layer', ['unstructured-blazer', 'olive']).bottom).toEqual([
      'wool-trousers',
      'navy',
    ]);
    expect(withPiece(SUIT, 'layer', null).bottom).toEqual(['wool-trousers', 'navy']);
  });

  it('keeps the colour on a new garment sold in it, else takes the most usual', () => {
    expect(inColour(garment('derby'), ['penny-loafer', 'espresso'])).toEqual(['derby', 'espresso']);
    const sneaker = garment('canvas-sneaker');
    expect(inColour(sneaker, ['penny-loafer', 'oxblood'])).toEqual([
      'canvas-sneaker',
      sneaker.colors[0],
    ]);
  });

  it('keeps the rows in place as options are chosen', () => {
    const ask = askOf(friends);
    if (!ask) throw new Error('no event');
    const service = createService();
    const results = service.handle({ id: 1, kind: 'results', ask });
    if (results.kind !== 'results') throw new Error(results.kind);
    const reply = service.handle({
      id: 2,
      kind: 'swaps',
      listId: results.listId,
      stage: OLIVE,
      slot: 'footwear',
      limit: 6,
    });
    if (reply.kind !== 'swaps') throw new Error(reply.kind);
    const before = optionsOf(OLIVE, reply.rows, 'footwear', OLIVE);
    expect(before[0]).toMatchObject({ name: 'Espresso leather loafers', on: true });
    expect(new Set(before.map((o) => o.key)).size).toBe(before.length);
    const second = before[1];
    if (!second) throw new Error('one option');
    const after = optionsOf(OLIVE, reply.rows, 'footwear', second.ids);
    expect(after.map((o) => o.key)).toEqual(before.map((o) => o.key));
    expect(after.filter((o) => o.on).map((o) => o.key)).toEqual([second.key]);
  });

  it('finds the pick a changed outfit came from', () => {
    const picks = [OLIVE, { ...SUIT }, { ...OLIVE, layer: null }].map(
      (ids): Worn => wear(ids).worn,
    );
    expect(nearestPick(picks, null)).toBe(0);
    expect(nearestPick(picks, withPiece(SUIT, 'footwear', ['derby', 'black']))).toBe(1);
    expect(nearestPick([], OLIVE)).toBe(0);
  });
});
