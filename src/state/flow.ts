/**
 * The flow: which screen is open and what the visitor has answered, as a pure reducer,
 * and the same thing in the address (CLAUDE.md §10), so Back and a reload work.
 */
import { EVENT_BY_ID } from '../data/occasions';
import type { Ask } from '../engine/service';
import { AVOIDABLE } from '../engine/prefs';
import type { OutfitIds, PieceIds } from '../engine/resolve';
import {
  DEFAULT_STYLE_OPTIONS,
  type EvalContext,
  type SlotRead,
  type StyleOptions,
} from '../engine/rules';
import { HOW_OPTIONS, NO_PREFERENCE, ONE_ANSWER, type How } from './how';
import { chosenOf, dressed, readiness, withMine, type Mine } from './pieces';
import { readOutfit, readPieces, writeOutfit, writePieces } from './url';

/** 'judged': How outfits are judged, which opens from any other screen and goes back to it. */
export type Screen = 'landing' | 'pieces' | 'where' | 'how' | 'result' | 'judged';
/** Suggest an outfit, or one of the two tools, which start from the visitor's own pieces (D47). */
export type Tool = 'suggest' | 'complete' | 'check';
/** When a wedding is (D42). 'any': not sure, which changes nothing. */
export type TimeOfDay = 'any' | 'day' | 'evening';

export interface Flow {
  screen: Screen;
  tool: Tool;
  /** What the visitor has, in Complete my outfit, or has on, in Check my outfit. */
  pieces: Mine;
  event: string | null;
  time: TimeOfDay;
  how: How;
  /** The outfit on the stage, or null for the best one. A new answer brings back the best. */
  outfit: OutfitIds | null;
  /** The options on How outfits are judged. Preferences, so they outlast a journey (D77). */
  style: StyleOptions;
}

export const START: Flow = {
  screen: 'landing',
  tool: 'suggest',
  pieces: {},
  event: null,
  time: 'any',
  how: NO_PREFERENCE,
  outfit: null,
  style: DEFAULT_STYLE_OPTIONS,
};

export type FlowAction =
  | { type: 'home' }
  | { type: 'suggest' }
  /** An outfit in the landing's row: its event's result, with nothing to answer first (D81). */
  | { type: 'example'; event: string }
  | { type: 'complete' }
  | { type: 'check' }
  /** A whole outfit in Complete: nothing to add, so check it. */
  | { type: 'checkThese' }
  /** A fix put on, pieces left for us to pick instead, or either undone. */
  | { type: 'wear'; pieces: Mine }
  | { type: 'piece'; slot: SlotRead; piece: PieceIds | null }
  /** "Build an outfit around these": Complete, with a piece from the result added. */
  | { type: 'build'; slot: SlotRead; piece: PieceIds }
  /** Back to the pieces, from the result. */
  | { type: 'pieces' }
  | { type: 'event'; event: string }
  | { type: 'time'; time: TimeOfDay }
  | { type: 'next' }
  /** "No particular event": chosen and continued in one go. */
  | { type: 'anywhere' }
  | { type: 'how'; change: Partial<How> }
  /** "Suggest an outfit", from How. */
  | { type: 'result' }
  | { type: 'outfit'; outfit: OutfitIds | null }
  | { type: 'judged' }
  | { type: 'style'; change: Partial<StyleOptions> }
  | { type: 'back' };

/** Only a wedding's colours follow the time of day, so only it asks. */
export const asksTime = (event: string | null): boolean => event === 'wedding';

/** Complete needs a piece to build around and one left to pick; Check needs a whole outfit. */
const canAsk = ({ tool, pieces }: Pick<Flow, 'tool' | 'pieces'>): boolean =>
  tool === 'suggest' || (tool === 'check' ? dressed(pieces) : readiness(pieces) === 'ready');

/** Check doesn't ask How: what's on is already on. */
const afterWhere = ({ tool }: Flow): Screen => (tool === 'check' ? 'result' : 'how');

/** New pieces start the outfit again. With a jacket of their own, How doesn't ask about one. */
const withPieces = (flow: Flow, pieces: Mine, outfit: OutfitIds | null = null): Flow => ({
  ...flow,
  pieces,
  how: pieces.layer ? { ...flow.how, jacket: NO_PREFERENCE.jacket } : flow.how,
  outfit,
});

/** The furthest screen the answers reach; null without any. For a link straight to How outfits are
 * judged, which has no screen to go back to. */
function furthest(flow: Flow): Flow | null {
  if (!canAsk(flow)) return { ...flow, screen: 'pieces' };
  if (flow.event) return { ...flow, screen: 'result' };
  return flow.tool === 'suggest' ? null : { ...flow, screen: 'where' };
}

export function flowReducer(flow: Flow, action: FlowAction): Flow {
  const fresh: Flow = { ...START, style: flow.style };
  switch (action.type) {
    case 'home':
      return fresh;
    case 'suggest':
      return { ...fresh, screen: 'where' };
    case 'example':
      return { ...fresh, screen: 'result', event: action.event };
    case 'complete':
      return { ...fresh, screen: 'pieces', tool: 'complete' };
    case 'check':
      return { ...fresh, screen: 'pieces', tool: 'check' };
    case 'checkThese':
      return dressed(flow.pieces)
        ? { ...flow, screen: 'where', tool: 'check', how: NO_PREFERENCE, outfit: null }
        : flow;
    case 'wear':
      // With every piece of theirs swapped for ours, it's a suggestion like any other.
      return withPieces(
        flow.tool === 'check'
          ? flow
          : { ...flow, tool: readiness(action.pieces) === 'none' ? 'suggest' : 'complete' },
        action.pieces,
      );
    case 'piece':
      return withPieces(flow, withMine(flow.pieces, action.slot, action.piece));
    case 'build':
      return withPieces(
        { ...flow, screen: 'pieces', tool: 'complete' },
        withMine(flow.pieces, action.slot, action.piece),
      );
    case 'pieces':
      return flow.tool === 'suggest' ? flow : { ...flow, screen: 'pieces' };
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
      if (flow.screen === 'pieces') return canAsk(flow) ? { ...flow, screen: 'where' } : flow;
      return flow.event ? { ...flow, screen: afterWhere(flow) } : flow;
    case 'anywhere':
      return { ...flow, screen: afterWhere(flow), event: 'none', time: 'any', outfit: null };
    case 'how':
      return { ...flow, how: { ...flow.how, ...action.change }, outfit: null };
    case 'result':
      return flow.event ? { ...flow, screen: 'result' } : flow;
    case 'outfit':
      return { ...flow, outfit: action.outfit };
    case 'judged':
      return { ...flow, screen: 'judged' };
    case 'style':
      return { ...flow, style: { ...flow.style, ...action.change }, outfit: null };
    case 'back':
      if (flow.screen === 'judged') return furthest(flow) ?? fresh;
      if (flow.screen === 'result') {
        return { ...flow, screen: flow.tool === 'check' ? 'where' : 'how' };
      }
      if (flow.screen === 'how') return { ...flow, screen: 'where' };
      return flow.screen === 'where' && flow.tool !== 'suggest'
        ? { ...flow, screen: 'pieces' }
        : fresh;
  }
}

/**
 * `s` the screen, `ev` the event, `t` a wedding's time of day, then How's answers under their own
 * names, and `o` the outfit when it isn't the best one. Defaults are left out. Complete my outfit
 * adds `pa=f` and Check my outfit `pa=c`, with the visitor's pieces in `c`. The options on How
 * outfits are judged are `sh=e` (the English shoe school) and `tm=1` (match warm and cool tones),
 * the only ones the landing has.
 */
export function writeFlow(flow: Flow): string {
  const { screen, tool, pieces, event, time, how, outfit, style } = flow;
  const query = new URLSearchParams();
  const options = () => {
    if (style.shoeSchool === 'english') query.set('sh', 'e');
    if (style.temperatureMatched) query.set('tm', '1');
  };
  if (screen === 'landing') {
    options();
    return query.size > 0 ? `?${query.toString()}` : '';
  }
  query.set('s', screen);
  if (tool !== 'suggest') query.set('pa', tool === 'check' ? 'c' : 'f');
  if (event) query.set('ev', event);
  if (time !== 'any') query.set('t', time);
  for (const question of ONE_ANSWER) {
    if (how[question] !== NO_PREFERENCE[question]) query.set(question, how[question]);
  }
  if (how.avoid.length > 0) query.set('avoid', how.avoid.join('.'));
  options();
  // The pieces' own separators are safe in an address, so they stay readable.
  const own = writePieces(pieces);
  return `?${query.toString()}${own ? `&c=${own}` : ''}${outfit ? `&o=${writeOutfit(outfit)}` : ''}`;
}

/** The screens an address can name; without one it's the landing. */
const SCREENS = ['pieces', 'where', 'how', 'result', 'judged'] as const;

/** Anything unknown falls back to a fresh start or a default, never an error. */
export function readFlow(search: string): Flow {
  const query = new URLSearchParams(search);
  const screen = SCREENS.find((s) => s === query.get('s'));
  const style: StyleOptions = {
    shoeSchool: query.get('sh') === 'e' ? 'english' : DEFAULT_STYLE_OPTIONS.shoeSchool,
    temperatureMatched: query.get('tm') === '1',
  };
  if (!screen) return { ...START, style };
  const pa = query.get('pa');
  const tool =
    pa === 'c' ? 'check' : screen === 'pieces' || pa === 'f' ? 'complete' : ('suggest' as const);
  const pieces = tool === 'suggest' ? {} : (readPieces(query.get('c') ?? '') ?? {});
  const ev = query.get('ev');
  const event = ev && EVENT_BY_ID.has(ev) ? ev : null;
  const t = query.get('t');
  const time = asksTime(event) && (t === 'day' || t === 'evening') ? t : 'any';
  const o = event && tool !== 'check' ? query.get('o') : null;
  // A link that skips an answer it needs asks for that first.
  const known = screen === 'how' && tool === 'check' ? 'where' : screen;
  const asked = canAsk({ tool, pieces }) ? (event ? known : 'where') : 'pieces';
  return withPieces(
    {
      screen: screen === 'pieces' || screen === 'judged' ? screen : asked,
      tool,
      pieces,
      event,
      time,
      how: tool === 'check' ? NO_PREFERENCE : readHow(query),
      outfit: null,
      style,
    },
    pieces,
    o ? readOutfit(o) : null,
  );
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
 * entry can hold the latest answers instead, and then they win (`entryIsNewer`). The options on How
 * outfits are judged belong to no journey, so the ones in use stay everywhere.
 */
export function goTo(now: Flow, entry: Flow, entryIsNewer: boolean): Flow {
  return { ...answersAt(now, entry, entryIsNewer), style: now.style };
}

function answersAt(now: Flow, entry: Flow, entryIsNewer: boolean): Flow {
  if (entryIsNewer || now.screen === 'landing' || entry.screen === 'landing') return entry;
  // Every piece swapped for ours made Complete a suggestion: the questions before it still lead on
  // to that, not back to the pieces that didn't fit.
  const swapped = now.tool === 'suggest' && entry.tool === 'complete' && now.event === entry.event;
  if (swapped && entry.screen !== 'pieces') return { ...now, screen: entry.screen };
  // Build an outfit around these: the suggestion it came from is another journey.
  if (now.tool !== entry.tool) return entry;
  const answered =
    entry.screen === 'pieces' ||
    entry.screen === 'judged' ||
    (canAsk(now) && (!!now.event || (entry.screen === 'where' && now.tool !== 'suggest')));
  return answered ? { ...now, screen: entry.screen } : entry;
}

/** What the engine judges by: the event, How's answers and the options. Null without an event. */
export function contextOf({ event, time, how, style }: Flow): EvalContext | null {
  const occasion = event ? EVENT_BY_ID.get(event)?.occasion : undefined;
  if (!event || !occasion) return null;
  const usual =
    style.shoeSchool === DEFAULT_STYLE_OPTIONS.shoeSchool &&
    style.temperatureMatched === DEFAULT_STYLE_OPTIONS.temperatureMatched;
  return {
    occasion,
    event,
    ...(time === 'any' ? {} : { time }),
    ...(usual ? {} : { options: style }),
    prefs: how,
  };
}

/** What to rank for these answers, or null before there's an event. Check ranks nothing. */
export function askOf(flow: Flow): Ask | null {
  const { tool, pieces } = flow;
  const ctx = contextOf(flow);
  if (!ctx || tool === 'check') return null;
  if (tool === 'suggest') return { path: 'whole', ctx };
  return canAsk({ tool, pieces }) ? { path: 'find', chosen: chosenOf(pieces), ctx } : null;
}
