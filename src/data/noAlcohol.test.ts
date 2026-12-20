import { describe, expect, it } from 'vitest';
import { COLORS } from './colors';
import { EVENT_GUIDE } from './eventGuide';
import { GARMENTS } from './garments';
import { EVENTS } from './occasions';

/** The app doesn't refer to alcohol in anything a visitor reads (D57). */
const ALCOHOL =
  /\b(drinks?|drinking|bars?|pubs?|cocktails?|wines?|beers?|alcohol|champagne|cognac|whisk(e)?y|brandy|bordeaux|toasts?)\b/i;

describe('no alcohol in what visitors read (D57)', () => {
  it('events: names, hints, phrases and what they mean', () => {
    for (const e of EVENTS) {
      expect([e.id, e.name, e.hint, e.phrase ?? ''].join(' '), e.id).not.toMatch(ALCOHOL);
      expect(EVENT_GUIDE[e.id] ?? '', e.id).not.toMatch(ALCOHOL);
    }
  });

  it('colour and garment names', () => {
    for (const c of COLORS) expect(`${c.id} ${c.name}`, c.id).not.toMatch(ALCOHOL);
    for (const g of GARMENTS) expect(JSON.stringify(g), g.id).not.toMatch(ALCOHOL);
  });
});
