import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/occasions';
import { flowReducer, readFlow, START, writeFlow, type Flow } from './flow';

describe('the flow in the address', () => {
  it('reads back exactly what it wrote, for every screen, event and time of day', () => {
    for (const event of [null, ...EVENTS.map((e) => e.id)]) {
      for (const time of ['any', 'day', 'evening'] as const) {
        const flow: Flow = { screen: 'where', event, time: event === 'wedding' ? time : 'any' };
        expect(readFlow(writeFlow(flow))).toEqual(flow);
      }
    }
    expect(writeFlow(START)).toBe('');
    expect(readFlow('')).toEqual(START);
  });

  it('opens the landing for anything it doesn’t know, and drops an unknown event', () => {
    expect(readFlow('?utm_source=x')).toEqual(START);
    expect(readFlow('?s=nowhere&ev=office')).toEqual(START);
    expect(readFlow('?s=where&ev=constructor&t=noon')).toEqual({
      screen: 'where',
      event: null,
      time: 'any',
    });
  });

  it('ignores a time of day on an event that doesn’t ask for one', () => {
    expect(readFlow('?s=where&ev=office&t=day').time).toBe('any');
  });
});

describe('answering Where', () => {
  const where: Flow = { screen: 'where', event: null, time: 'any' };

  it('keeps the wedding’s time of day only while the wedding is chosen', () => {
    const wedding = flowReducer(where, { type: 'event', event: 'wedding' });
    const evening = flowReducer(wedding, { type: 'time', time: 'evening' });
    expect(evening).toEqual({ screen: 'where', event: 'wedding', time: 'evening' });
    expect(flowReducer(evening, { type: 'event', event: 'office' }).time).toBe('any');
  });

  it('starts fresh from the landing', () => {
    const chosen: Flow = { screen: 'where', event: 'office', time: 'any' };
    expect(flowReducer(chosen, { type: 'home' })).toEqual(START);
    expect(flowReducer(START, { type: 'suggest' })).toEqual(where);
  });
});
