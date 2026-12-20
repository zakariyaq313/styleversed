/**
 * The redesign's flow: which screen is open and what the visitor has answered, as a pure reducer,
 * and the same thing in the address (CLAUDE.md §10), so Back and a reload work. Outfits join it
 * with the result screen.
 */
import { EVENT_BY_ID } from '../data/occasions';
import { AVOIDABLE } from '../engine/prefs';
import { HOW_OPTIONS, NO_PREFERENCE, ONE_ANSWER, type How } from './how';

export type Screen = 'landing' | 'where' | 'how';
/** When a wedding is (D42). 'any': not sure, which changes nothing. */
export type TimeOfDay = 'any' | 'day' | 'evening';

export interface Flow {
  screen: Screen;
  event: string | null;
  time: TimeOfDay;
  how: How;
}

export const START: Flow = { screen: 'landing', event: null, time: 'any', how: NO_PREFERENCE };

export type FlowAction =
  | { type: 'home' }
  | { type: 'suggest' }
  | { type: 'event'; event: string }
  | { type: 'time'; time: TimeOfDay }
  | { type: 'next' }
  /** "No particular event": chosen and continued in one go. */
  | { type: 'anywhere' }
  | { type: 'how'; change: Partial<How> }
  | { type: 'back' };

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
    case 'next':
      return flow.event ? { ...flow, screen: 'how' } : flow;
    case 'anywhere':
      return { ...flow, screen: 'how', event: 'none', time: 'any' };
    case 'how':
      return { ...flow, how: { ...flow.how, ...action.change } };
    case 'back':
      return flow.screen === 'how' ? { ...flow, screen: 'where' } : START;
  }
}

/**
 * `s` the screen, `ev` the event, `t` a wedding's time of day, then How's answers under their own
 * names. Defaults are left out, and the landing needs none.
 */
export function writeFlow({ screen, event, time, how }: Flow): string {
  if (screen === 'landing') return '';
  const query = new URLSearchParams({ s: screen });
  if (event) query.set('ev', event);
  if (time !== 'any') query.set('t', time);
  for (const question of ONE_ANSWER) {
    if (how[question] !== NO_PREFERENCE[question]) query.set(question, how[question]);
  }
  if (how.avoid.length > 0) query.set('avoid', how.avoid.join('.'));
  return `?${query.toString()}`;
}

/** Anything unknown falls back to a fresh start or a default, never an error. */
export function readFlow(search: string): Flow {
  const query = new URLSearchParams(search);
  const screen = query.get('s');
  if (screen !== 'where' && screen !== 'how') return START;
  const ev = query.get('ev');
  const event = ev && EVENT_BY_ID.has(ev) ? ev : null;
  const t = query.get('t');
  const time = asksTime(event) && (t === 'day' || t === 'evening') ? t : 'any';
  // How needs an event, so a link without one asks for it first.
  return { screen: event ? screen : 'where', event, time, how: readHow(query) };
}

function readHow(query: URLSearchParams): How {
  const answer = <T extends string>(question: string, options: readonly { value: T }[], none: T) =>
    options.find((o) => o.value === query.get(question))?.value ?? none;
  const avoid = query.get('avoid')?.split('.') ?? [];
  return {
    jacket: answer('jacket', HOW_OPTIONS.jacket, NO_PREFERENCE.jacket),
    weather: answer('weather', HOW_OPTIONS.weather, NO_PREFERENCE.weather),
    look: answer('look', HOW_OPTIONS.look, NO_PREFERENCE.look),
    colour: answer('colour', HOW_OPTIONS.colour, NO_PREFERENCE.colour),
    avoid: AVOIDABLE.filter((group) => avoid.includes(group)),
  };
}

/**
 * The browser went Back or Forward to an entry. Between the questions the visitor's latest answers
 * stay and only the screen changes: an entry's address is as old as the visit to it, so going back
 * to change the event would otherwise lose what was said on How. After a jump over a question the
 * entry can hold the latest answers instead, and then they win (`entryIsNewer`).
 */
export function goTo(now: Flow, entry: Flow, entryIsNewer: boolean): Flow {
  if (entryIsNewer || now.screen === 'landing' || entry.screen === 'landing' || !now.event) {
    return entry;
  }
  return { ...now, screen: entry.screen };
}
