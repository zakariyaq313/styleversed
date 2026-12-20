import { describe, expect, it } from 'vitest';
import { AVOIDABLE } from '../engine/prefs';
import {
  answerOf,
  HOW_OPTIONS,
  NO_PREFERENCE,
  QUESTIONS,
  soFar,
  toggleAvoid,
  type How,
} from './how';

const how = (change: Partial<How>): How => ({ ...NO_PREFERENCE, ...change });

describe('what has been said so far', () => {
  it('leaves everything to the app when nothing is chosen', () => {
    expect(soFar(NO_PREFERENCE, 'any')).toEqual({ said: [], rest: 'Everything: our call' });
  });

  it('says only what was chosen, in the order it was asked', () => {
    expect(soFar(how({ look: 'rugged', avoid: ['pink-red'] }), 'any')).toEqual({
      said: ['Rugged look', 'No reds or pinks'],
      rest: 'Everything else: our call',
    });
  });

  it('joins the colours to avoid into one line', () => {
    expect(soFar(how({ avoid: ['beige-brown'] }), 'any').said).toEqual(['No browns']);
    expect(soFar(how({ avoid: ['beige-brown', 'pink-red', 'purple'] }), 'any').said).toEqual([
      'No browns, reds, pinks or purples',
    ]);
  });

  it('includes a wedding’s time of day', () => {
    expect(soFar(NO_PREFERENCE, 'evening').said).toEqual(['In the evening']);
    expect(soFar(NO_PREFERENCE, 'day').said).toEqual(['During the day']);
  });

  it('leaves nothing over once every question is answered', () => {
    const all = how({
      jacket: 'none',
      weather: 'cold',
      look: 'minimal',
      colour: 'earthy',
      avoid: ['green'],
    });
    expect(soFar(all, 'any')).toEqual({
      said: ['No jacket', 'Cold weather', 'Minimal look', 'Earthy colours', 'No greens'],
      rest: null,
    });
  });

  it('has words for every answer but the default', () => {
    for (const key of ['jacket', 'weather', 'look', 'colour'] as const) {
      for (const { value } of HOW_OPTIONS[key].slice(1)) {
        expect(soFar({ ...NO_PREFERENCE, [key]: value }, 'any').said, value).toHaveLength(1);
      }
      expect(HOW_OPTIONS[key][0].value).toBe(NO_PREFERENCE[key]);
    }
  });
});

describe('what each question says on its row', () => {
  it('says nothing until it is answered', () => {
    for (const question of Object.keys(QUESTIONS) as (keyof typeof QUESTIONS)[]) {
      expect(answerOf(NO_PREFERENCE, question)).toBeNull();
    }
  });

  it('names the answer as its chip does', () => {
    expect(answerOf(how({ jacket: 'none' }), 'jacket')).toBe('No jacket');
    expect(answerOf(how({ weather: 'cold' }), 'weather')).toBe('Cold');
    expect(answerOf(how({ look: 'smart-casual' }), 'look')).toBe('Smart-casual');
    expect(answerOf(how({ colour: 'pop' }), 'colour')).toBe('A pop of colour');
  });

  it('lists the colours to avoid, a comma between groups', () => {
    expect(answerOf(how({ avoid: ['green'] }), 'avoid')).toBe('Greens');
    expect(answerOf(how({ avoid: ['green', 'pink-red'] }), 'avoid')).toBe('Greens, reds and pinks');
    expect(answerOf(how({ avoid: ['beige-brown', 'green', 'purple'] }), 'avoid')).toBe(
      'Browns, greens, purples',
    );
  });

  it('gives every question a name and a hint of what it holds', () => {
    for (const { name, hint } of Object.values(QUESTIONS)) {
      expect(name).not.toBe('');
      expect(hint).not.toBe('');
    }
  });
});

describe('colours to avoid', () => {
  it('offers the engine’s five groups', () => {
    expect(HOW_OPTIONS.avoid.map((o) => o.value)).toEqual(AVOIDABLE);
  });

  it('adds and removes a group, keeping the order they are offered in', () => {
    expect(toggleAvoid([], 'purple')).toEqual(['purple']);
    expect(toggleAvoid(['purple'], 'green')).toEqual(['green', 'purple']);
    expect(toggleAvoid(['green', 'purple'], 'green')).toEqual(['purple']);
  });
});
