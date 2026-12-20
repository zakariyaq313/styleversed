import { describe, expect, it } from 'vitest';
import { EVENT_GUIDE } from './eventGuide';
import { EVENTS } from './occasions';

const REAL = EVENTS.filter((e) => e.id !== 'none');

describe('what each event means', () => {
  it('has a text for every event, and for nothing else', () => {
    expect(Object.keys(EVENT_GUIDE).sort()).toEqual(REAL.map((e) => e.id).sort());
  });

  it('keeps each text short enough to read before choosing (the panel fits about 260 letters)', () => {
    for (const [id, text] of Object.entries(EVENT_GUIDE)) {
      expect(text.length, id).toBeGreaterThan(80);
      expect(text.length, id).toBeLessThanOrEqual(260);
    }
  });

  it('speaks to the visitor, never about a "he" (D55), in whole sentences', () => {
    for (const [id, text] of Object.entries(EVENT_GUIDE)) {
      expect(text, id).not.toMatch(/\b(he|him|his)\b/i);
      expect(text, id).toMatch(/^[A-Z].*\.$/);
    }
  });
});
