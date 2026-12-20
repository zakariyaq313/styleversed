/**
 * Occasions and the events that map to them (docs/styling-rules.md, "Occasion").
 *
 * Each occasion accepts its target level ± 1 (the authorities call the middle of the scale
 * fuzzy). The twelve events come from the approved design; their mapping to an occasion is a
 * product decision, not a sourced rule.
 */
import type { Formality } from './garments';

export type Occasion =
  | 'lounge'
  | 'casual'
  | 'smart-casual'
  | 'business-casual'
  | 'business-formal'
  | 'any';

export interface OccasionDef {
  name: string;
  /** null for "any": no target, nothing is scored for distance. */
  target: Formality | null;
  window: readonly [lo: Formality, hi: Formality];
}

export const OCCASIONS: Readonly<Record<Occasion, OccasionDef>> = {
  lounge: { name: 'Lounge', target: 1, window: [1, 2] },
  casual: { name: 'Casual', target: 2, window: [1, 3] },
  'smart-casual': { name: 'Smart casual', target: 3, window: [2, 4] },
  'business-casual': { name: 'Business casual', target: 4, window: [3, 5] },
  'business-formal': { name: 'Business formal', target: 5, window: [4, 5] },
  any: { name: 'Any occasion', target: null, window: [1, 5] },
};

export type EventGroup = 'Work' | 'Social' | 'Everyday' | 'Or';

export interface EventDef {
  id: string;
  name: string;
  hint: string;
  group: EventGroup;
  occasion: Occasion;
  /** The event in the middle of a sentence: "Easy contrast for dinner out: …" (D39). Null for
   * "No particular event", which the sentence leaves out. */
  phrase: string | null;
  /** Accepts more than its occasion does (D42). */
  window?: readonly [lo: Formality, hi: Formality];
}

export const EVENTS: readonly EventDef[] = [
  { id: 'office', name: 'Everyday office', hint: 'Desk days and team meetings', group: 'Work', occasion: 'business-casual', phrase: 'for the office' },
  { id: 'client', name: 'Client meeting', hint: 'Presenting, pitching, important visitors', group: 'Work', occasion: 'business-formal', phrase: 'for a client meeting' },
  { id: 'interview', name: 'Job interview', hint: 'A careful first impression', group: 'Work', occasion: 'business-formal', phrase: 'for a job interview' },
  { id: 'creative', name: 'Relaxed workplace', hint: 'Studios, start-ups, casual offices', group: 'Work', occasion: 'smart-casual', phrase: 'for a relaxed workplace' },
  { id: 'wedding', name: 'Wedding guest', hint: 'Ceremony and reception', group: 'Social', occasion: 'business-formal', phrase: 'as a wedding guest', window: [3, 5] },
  { id: 'party', name: 'Evening party', hint: 'A celebration, a dressed-up night', group: 'Social', occasion: 'business-casual', phrase: 'for an evening party' },
  { id: 'dinner', name: 'Dinner out', hint: 'A good restaurant, a date', group: 'Social', occasion: 'smart-casual', phrase: 'for dinner out' },
  { id: 'friends', name: 'Meeting friends', hint: 'A film, a game, a casual get-together', group: 'Social', occasion: 'smart-casual', phrase: 'for meeting friends' },
  { id: 'family', name: 'Family gathering', hint: 'Lunch, birthdays, holidays', group: 'Everyday', occasion: 'casual', phrase: 'for a family gathering' },
  { id: 'weekend', name: 'Weekend out', hint: 'Errands, coffee, a walk', group: 'Everyday', occasion: 'casual', phrase: 'for a weekend out' },
  { id: 'travel', name: 'Travel day', hint: 'Airports and long journeys', group: 'Everyday', occasion: 'casual', phrase: 'for a travel day' },
  { id: 'home', name: 'At home', hint: 'Lounging, working from the sofa', group: 'Everyday', occasion: 'lounge', phrase: 'at home' },
  { id: 'none', name: 'No particular event', hint: 'Just show me what goes together, at any level of dress', group: 'Or', occasion: 'any', phrase: null },
];

export const EVENT_BY_ID: ReadonlyMap<string, EventDef> = new Map(EVENTS.map((e) => [e.id, e]));

/** The formality levels accepted: the occasion's, unless the event has its own. */
export const windowAt = (
  occasion: Occasion,
  event: string | undefined,
): readonly [lo: Formality, hi: Formality] =>
  EVENT_BY_ID.get(event ?? '')?.window ?? OCCASIONS[occasion].window;
