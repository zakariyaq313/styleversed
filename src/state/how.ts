/**
 * "How do you like it?": the five optional questions, their answers, and what the visitor has said
 * so far in words. The answers are the engine's preferences (prefs.ts).
 */
import { AVOIDABLE, DEFAULT_PREFS, type Prefs } from '../engine/prefs';
import type { TimeOfDay } from './flow';

export type Avoidable = (typeof AVOIDABLE)[number];

/** Each question's first answer is its default, which changes nothing. */
export const HOW_OPTIONS = {
  jacket: [
    { value: 'either', label: 'Either' },
    { value: 'jacket', label: 'Jacket', said: 'With a jacket' },
    { value: 'none', label: 'No jacket', said: 'No jacket' },
  ],
  weather: [
    { value: 'any', label: 'Any' },
    { value: 'hot', label: 'Hot', said: 'Hot weather' },
    { value: 'mild', label: 'Mild', said: 'Mild weather' },
    { value: 'cold', label: 'Cold', said: 'Cold weather' },
    { value: 'rainy', label: 'Rainy', said: 'Rainy weather' },
  ],
  look: [
    { value: 'any', label: 'Any' },
    { value: 'classic', label: 'Classic', said: 'Classic look' },
    { value: 'smart-casual', label: 'Smart-casual', said: 'Smart-casual look' },
    { value: 'rugged', label: 'Rugged', said: 'Rugged look' },
    { value: 'minimal', label: 'Minimal', said: 'Minimal look' },
    { value: 'relaxed', label: 'Relaxed', said: 'Relaxed look' },
  ],
  colour: [
    { value: 'any', label: 'Any' },
    { value: 'neutrals', label: 'Neutrals', said: 'Neutral colours' },
    { value: 'earthy', label: 'Earthy', said: 'Earthy colours' },
    { value: 'pop', label: 'A pop of colour', said: 'A pop of colour' },
  ],
  /** `dots`: colours that show what the group holds. */
  avoid: [
    {
      value: 'beige-brown',
      label: 'Browns',
      words: ['browns'],
      dots: ['stone', 'camel', 'chocolate'],
    },
    { value: 'green', label: 'Greens', words: ['greens'], dots: ['sage', 'olive', 'forest'] },
    {
      value: 'pink-red',
      label: 'Reds and pinks',
      words: ['reds', 'pinks'],
      dots: ['pale-pink', 'coral', 'burgundy'],
    },
    { value: 'yellow-orange', label: 'Yellows', words: ['yellows'], dots: ['mustard', 'ochre'] },
    { value: 'purple', label: 'Purples', words: ['purples'], dots: ['lavender', 'aubergine'] },
  ],
} as const;

export interface How extends Prefs {
  avoid: readonly Avoidable[];
}

/** The four questions with one answer, in the order they're asked; `avoid` takes several. */
export const ONE_ANSWER = ['jacket', 'weather', 'look', 'colour'] as const;

export const NO_PREFERENCE: How = {
  jacket: DEFAULT_PREFS.jacket,
  weather: DEFAULT_PREFS.weather,
  look: DEFAULT_PREFS.look,
  colour: DEFAULT_PREFS.colour,
  avoid: [],
};

/** Each question's row: its name, and before it's answered, a hint of what it holds (D69). */
export const QUESTIONS = {
  jacket: { name: 'Jacket', hint: 'With or without' },
  weather: { name: 'Weather', hint: 'Hot, mild, cold or rainy' },
  look: { name: 'Look', hint: 'Classic, rugged, relaxed and more' },
  colour: { name: 'Colour', hint: 'Neutrals, earthy or a pop of colour' },
  avoid: { name: 'Colours to avoid', hint: 'Browns, greens, reds and more' },
} as const;

export type Question = keyof typeof QUESTIONS;

/** What a question's row says once it's answered ("Cold", "Greens, purples"); null before. */
export function answerOf(how: How, question: Question): string | null {
  if (question === 'avoid') {
    const labels = HOW_OPTIONS.avoid.flatMap((o) => (how.avoid.includes(o.value) ? o.label : []));
    if (labels.length === 0) return null;
    // Commas only: "Reds and pinks" has an "and" of its own.
    return [labels[0], ...labels.slice(1).map((label) => label.toLowerCase())].join(', ');
  }
  const chosen = HOW_OPTIONS[question].find((o) => o.value === how[question]);
  return chosen && 'said' in chosen ? chosen.label : null;
}

/** Adds or removes a group, kept in the order they're offered in. */
export const toggleAvoid = (avoid: readonly Avoidable[], group: Avoidable): Avoidable[] =>
  AVOIDABLE.filter((g) => avoid.includes(g) !== (g === group));

const TIMES = { day: 'During the day', evening: 'In the evening' } as const;

/** What the visitor has asked for, and what is left to the app (null once nothing is). */
export function soFar(how: How, time: TimeOfDay): { said: string[]; rest: string | null } {
  const answers: string[] = ONE_ANSWER.flatMap((question) =>
    HOW_OPTIONS[question].flatMap((o) => (o.value === how[question] && 'said' in o ? o.said : [])),
  );
  const words = HOW_OPTIONS.avoid.flatMap((o) => (how.avoid.includes(o.value) ? o.words : []));
  if (words.length > 0) answers.push(`No ${listed(words)}`);
  const said = time === 'any' ? answers : [TIMES[time], ...answers];
  const questions = ONE_ANSWER.length + 1;
  if (answers.length === questions) return { said, rest: null };
  return { said, rest: said.length > 0 ? 'Everything else: our call' : 'Everything: our call' };
}

/** "browns", "reds or pinks", "browns, reds or pinks". */
const listed = (words: readonly string[]): string =>
  words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} or ${words.at(-1) ?? ''}`;
