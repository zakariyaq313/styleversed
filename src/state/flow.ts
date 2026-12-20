/**
 * The redesign's flow: which screen is open and what the visitor has answered, as a pure reducer,
 * and the same thing in the address (CLAUDE.md §10), so Back and a reload work. Outfits join it
 * with the result screen.
 */
import { EVENT_BY_ID } from '../data/occasions';

export type Screen = 'landing' | 'where';
/** When a wedding is (D42). 'any': not sure, which changes nothing. */
export type TimeOfDay = 'any' | 'day' | 'evening';

export interface Flow {
  screen: Screen;
  event: string | null;
  time: TimeOfDay;
}

export const START: Flow = { screen: 'landing', event: null, time: 'any' };

export type FlowAction =
  | { type: 'home' }
  | { type: 'suggest' }
  | { type: 'event'; event: string }
  | { type: 'time'; time: TimeOfDay };

/** Only a wedding's colours follow the time of day, so only it asks. */
export const asksTime = (event: string | null): boolean => event === 'wedding';

export function flowReducer(flow: Flow, action: FlowAction): Flow {
  switch (action.type) {
    case 'home':
      return START;
    case 'suggest':
      return { ...START, screen: 'where' };
    case 'event':
      return { ...flow, event: action.event, time: asksTime(action.event) ? flow.time : 'any' };
    case 'time':
      return { ...flow, time: action.time };
  }
}

/** `s` the screen, `ev` the event, `t` a wedding's time of day. The landing needs none. */
export function writeFlow({ screen, event, time }: Flow): string {
  if (screen === 'landing') return '';
  const query = new URLSearchParams({ s: screen });
  if (event) query.set('ev', event);
  if (time !== 'any') query.set('t', time);
  return `?${query.toString()}`;
}

/** Anything unknown falls back to a fresh start, never an error. */
export function readFlow(search: string): Flow {
  const query = new URLSearchParams(search);
  if (query.get('s') !== 'where') return START;
  const ev = query.get('ev');
  const event = ev && EVENT_BY_ID.has(ev) ? ev : null;
  const t = query.get('t');
  const time = asksTime(event) && (t === 'day' || t === 'evening') ? t : 'any';
  return { screen: 'where', event, time };
}
