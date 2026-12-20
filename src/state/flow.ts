/**
 * The redesign's flow: which screen is open and what the visitor has answered, as a pure reducer,
 * and the same thing in the address (CLAUDE.md §10), so Back and a reload work.
 */
import { EVENT_BY_ID } from '../data/occasions';
import type { Ask } from '../engine/service';
import { AVOIDABLE } from '../engine/prefs';
import type { OutfitIds } from '../engine/resolve';
import { HOW_OPTIONS, NO_PREFERENCE, ONE_ANSWER, type How } from './how';
import { readOutfit, writeOutfit } from './url';

export type Screen = 'landing' | 'where' | 'how' | 'result';
/** When a wedding is (D42). 'any': not sure, which changes nothing. */
export type TimeOfDay = 'any' | 'day' | 'evening';

export interface Flow {
  screen: Screen;
  event: string | null;
  time: TimeOfDay;
  how: How;
  /** The outfit on the stage, or null for the best one. A new answer brings back the best. */
  outfit: OutfitIds | null;
}

export const START: Flow = {
  screen: 'landing',
  event: null,
  time: 'any',
  how: NO_PREFERENCE,
  outfit: null,
};

export type FlowAction =
  | { type: 'home' }
  | { type: 'suggest' }
  | { type: 'event'; event: string }
  | { type: 'time'; time: TimeOfDay }
  | { type: 'next' }
  /** "No particular event": chosen and continued in one go. */
  | { type: 'anywhere' }
  | { type: 'how'; change: Partial<How> }
  /** "Suggest an outfit", from How. */
  | { type: 'result' }
  | { type: 'outfit'; outfit: OutfitIds | null }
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
      return {
        ...flow,
        event: action.event,
        time: asksTime(action.event) ? flow.time : 'any',
        outfit: null,
      };
    case 'time':
      return { ...flow, time: action.time, outfit: null };
    case 'next':
      return flow.event ? { ...flow, screen: 'how' } : flow;
    case 'anywhere':
      return { ...flow, screen: 'how', event: 'none', time: 'any', outfit: null };
    case 'how':
      return { ...flow, how: { ...flow.how, ...action.change }, outfit: null };
    case 'result':
      return flow.event ? { ...flow, screen: 'result' } : flow;
    case 'outfit':
      return { ...flow, outfit: action.outfit };
    case 'back':
      if (flow.screen === 'result') return { ...flow, screen: 'how' };
      return flow.screen === 'how' ? { ...flow, screen: 'where' } : START;
  }
}

/**
 * `s` the screen, `ev` the event, `t` a wedding's time of day, then How's answers under their own
 * names, and `o` the outfit when it isn't the best one. Defaults are left out, and the landing
 * needs none.
 */
export function writeFlow({ screen, event, time, how, outfit }: Flow): string {
  if (screen === 'landing') return '';
  const query = new URLSearchParams({ s: screen });
  if (event) query.set('ev', event);
  if (time !== 'any') query.set('t', time);
  for (const question of ONE_ANSWER) {
    if (how[question] !== NO_PREFERENCE[question]) query.set(question, how[question]);
  }
  if (how.avoid.length > 0) query.set('avoid', how.avoid.join('.'));
  // The outfit's own separators are safe in an address, so it stays readable.
  return `?${query.toString()}${outfit ? `&o=${writeOutfit(outfit)}` : ''}`;
}

/** Anything unknown falls back to a fresh start or a default, never an error. */
export function readFlow(search: string): Flow {
  const query = new URLSearchParams(search);
  const screen = query.get('s');
  if (screen !== 'where' && screen !== 'how' && screen !== 'result') return START;
  const ev = query.get('ev');
  const event = ev && EVENT_BY_ID.has(ev) ? ev : null;
  const t = query.get('t');
  const time = asksTime(event) && (t === 'day' || t === 'evening') ? t : 'any';
  const o = event ? query.get('o') : null;
  // How and the result need an event, so a link without one asks for it first.
  return {
    screen: event ? screen : 'where',
    event,
    time,
    how: readHow(query),
    outfit: o ? readOutfit(o) : null,
  };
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

/** What to ask the engine for these answers, or null before there's an event. */
export function askOf({ event, time, how }: Flow): Extract<Ask, { path: 'whole' }> | null {
  const occasion = event ? EVENT_BY_ID.get(event)?.occasion : undefined;
  if (!event || !occasion) return null;
  const ctx = { occasion, event, ...(time === 'any' ? {} : { time }), prefs: how };
  return { path: 'whole', ctx };
}
