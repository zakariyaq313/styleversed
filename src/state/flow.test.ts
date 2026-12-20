import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/occasions';
import { AVOIDABLE } from '../engine/prefs';
import { flowReducer, goTo, readFlow, START, writeFlow, type Flow } from './flow';
import { HOW_OPTIONS, NO_PREFERENCE, type How } from './how';

const where: Flow = { ...START, screen: 'where' };
const RUGGED: How = { ...NO_PREFERENCE, look: 'rugged', avoid: ['pink-red'] };

const oneOf = <T>(options: readonly { value: T }[]) =>
  fc.constantFrom(...options.map((o) => o.value));
const anyHow: fc.Arbitrary<How> = fc.record({
  jacket: oneOf(HOW_OPTIONS.jacket),
  weather: oneOf(HOW_OPTIONS.weather),
  look: oneOf(HOW_OPTIONS.look),
  colour: oneOf(HOW_OPTIONS.colour),
  avoid: fc.subarray([...AVOIDABLE]),
});
const anyFlow: fc.Arbitrary<Flow> = fc
  .record({
    screen: fc.constantFrom('where' as const, 'how' as const),
    event: fc.constantFrom(null, ...EVENTS.map((e) => e.id)),
    time: fc.constantFrom('any' as const, 'day' as const, 'evening' as const),
    how: anyHow,
  })
  .map((f) => ({
    ...f,
    screen: f.event ? f.screen : 'where',
    time: f.event === 'wedding' ? f.time : 'any',
  }));

describe('the flow in the address', () => {
  it('reads back exactly what it wrote, for any answers', () => {
    fc.assert(
      fc.property(anyFlow, (flow) => {
        expect(readFlow(writeFlow(flow))).toEqual(flow);
      }),
    );
    expect(writeFlow(START)).toBe('');
    expect(readFlow('')).toEqual(START);
  });

  it('writes only what was chosen, in plain words', () => {
    expect(writeFlow({ screen: 'how', event: 'friends', time: 'any', how: NO_PREFERENCE })).toBe(
      '?s=how&ev=friends',
    );
    const avoid = ['green', 'pink-red'] as const;
    expect(
      writeFlow({ screen: 'how', event: 'friends', time: 'any', how: { ...RUGGED, avoid } }),
    ).toBe('?s=how&ev=friends&look=rugged&avoid=green.pink-red');
  });

  it('opens the landing for anything it doesn’t know, and drops unknown answers', () => {
    expect(readFlow('?utm_source=x')).toEqual(START);
    expect(readFlow('?s=nowhere&ev=office')).toEqual(START);
    expect(readFlow('?s=where&ev=constructor&t=noon')).toEqual(where);
    expect(readFlow('?s=how&ev=office&look=loud&jacket=toString&avoid=blue.green.green')).toEqual({
      screen: 'how',
      event: 'office',
      time: 'any',
      how: { ...NO_PREFERENCE, avoid: ['green'] },
    });
  });

  it('asks where first when a link to How has no event', () => {
    expect(readFlow('?s=how&look=rugged')).toEqual({
      ...where,
      how: { ...NO_PREFERENCE, look: 'rugged' },
    });
  });

  it('ignores a time of day on an event that doesn’t ask for one', () => {
    expect(readFlow('?s=where&ev=office&t=day').time).toBe('any');
  });
});

describe('answering', () => {
  it('keeps the wedding’s time of day only while the wedding is chosen', () => {
    const wedding = flowReducer(where, { type: 'event', event: 'wedding' });
    const evening = flowReducer(wedding, { type: 'time', time: 'evening' });
    expect(evening).toEqual({ ...where, event: 'wedding', time: 'evening' });
    expect(flowReducer(evening, { type: 'event', event: 'office' }).time).toBe('any');
  });

  it('starts fresh from the landing', () => {
    const chosen: Flow = { screen: 'how', event: 'office', time: 'any', how: RUGGED };
    expect(flowReducer(chosen, { type: 'home' })).toEqual(START);
    expect(flowReducer(START, { type: 'suggest' })).toEqual(where);
  });

  it('goes on to How only once there is an event, or for no particular one', () => {
    expect(flowReducer(where, { type: 'next' })).toEqual(where);
    expect(flowReducer({ ...where, event: 'office' }, { type: 'next' }).screen).toBe('how');
    const evening: Flow = { ...where, event: 'wedding', time: 'evening' };
    expect(flowReducer(evening, { type: 'anywhere' })).toEqual({
      ...where,
      screen: 'how',
      event: 'none',
    });
  });

  it('keeps How’s answers while the event is changed', () => {
    const how: Flow = { screen: 'how', event: 'office', time: 'any', how: RUGGED };
    const back = flowReducer(how, { type: 'back' });
    expect(back).toEqual({ ...how, screen: 'where' });
    const dinner = flowReducer(back, { type: 'event', event: 'dinner' });
    expect(flowReducer(dinner, { type: 'next' }).how).toEqual(RUGGED);
  });

  it('changes one preference and leaves the others', () => {
    const how: Flow = { screen: 'how', event: 'office', time: 'any', how: RUGGED };
    expect(flowReducer(how, { type: 'how', change: { weather: 'cold' } }).how).toEqual({
      ...RUGGED,
      weather: 'cold',
    });
  });
});

describe('the browser’s Back and Forward', () => {
  const how: Flow = { screen: 'how', event: 'office', time: 'any', how: RUGGED };

  it('keeps the latest answers between the questions, and changes only the screen', () => {
    const older = false;
    expect(goTo(how, { ...where, event: 'dinner' }, older)).toEqual({ ...how, screen: 'where' });
    const changed: Flow = { ...how, screen: 'where', event: 'dinner' };
    expect(goTo(changed, how, older)).toEqual({ ...how, event: 'dinner' });
  });

  it('takes the entry’s answers when they are the latest', () => {
    const old: Flow = { ...where, event: 'office' };
    expect(goTo(old, how, true)).toEqual(how);
  });

  it('takes everything from the address when coming from or going to the landing', () => {
    expect(goTo(START, how, false)).toEqual(how);
    expect(goTo(how, START, false)).toEqual(START);
  });

  it('never opens How without an event', () => {
    expect(goTo(where, how, false)).toEqual(how);
  });
});
