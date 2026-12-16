import { describe, expect, it } from 'vitest';
import { EVENTS, EVENT_BY_ID, OCCASIONS } from './occasions.ts';

describe('occasions and events', () => {
  it('give every occasion a window of one level either side of its target, inside 1–5', () => {
    expect(OCCASIONS['smart-casual']).toMatchObject({ target: 3, window: [2, 4] });
    expect(OCCASIONS.lounge.window).toEqual([1, 2]);
    expect(OCCASIONS['business-formal'].window).toEqual([4, 5]);
    expect(OCCASIONS.any).toMatchObject({ target: null, window: [1, 5] });
  });

  it('lists the twelve events from the design plus "No particular event"', () => {
    expect(EVENTS).toHaveLength(13);
    expect(new Set(EVENTS.map((e) => e.id)).size).toBe(13);
    expect(EVENT_BY_ID.get('client')?.occasion).toBe('business-formal');
    expect(EVENT_BY_ID.get('home')?.occasion).toBe('lounge');
    expect(EVENT_BY_ID.get('none')?.occasion).toBe('any');
  });

  it('give every event a phrase for the middle of a sentence, except "No particular event" (D39)', () => {
    for (const e of EVENTS.filter((x) => x.id !== 'none'))
      expect(e.phrase).toMatch(/^(for|as|at) [a-z]/);
    expect(EVENT_BY_ID.get('dinner')?.phrase).toBe('for dinner out');
    expect(EVENT_BY_ID.get('wedding')?.phrase).toBe('as a wedding guest');
    expect(EVENT_BY_ID.get('home')?.phrase).toBe('at home');
    expect(EVENT_BY_ID.get('none')?.phrase).toBeNull();
  });
});
