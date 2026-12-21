import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/occasions';
import type { OutfitIds } from '../engine/resolve';
import { whyStuck } from '../engine/stuck';
import { chosenOf, type Mine } from './pieces';
import { stuckView, swappedText } from './stuck';

const view = (mine: Mine, event: string) => {
  const occasion = EVENTS.find((e) => e.id === event)?.occasion;
  if (!occasion) throw new Error(event);
  const stuck = whyStuck({ chosen: chosenOf(mine), ctx: { occasion, event } });
  if (!stuck) throw new Error('Something fits.');
  return stuckView(mine, event, stuck);
};

const COAT = { layer: ['sport-coat', 'navy'], top: ['crew-tee', 'navy'] } satisfies Mine;

describe('Nothing fits', () => {
  it('says which piece the event rules out, and where they would all go (canvas N7)', () => {
    const v = view(COAT, 'office');
    expect(v.title).toBe('Nothing fits for the office.');
    expect(v.stamp).toBe('Not for the office.');
    expect(v.lead).toBe('A T-shirt is too casual for the office, whatever the colour.');
    expect(v.rows.map((r) => [r.label, r.note ?? r.waits])).toEqual([
      ['Jacket', null],
      ['Top', 'Too casual for the office'],
      ['Bottom', 'Our pick, once the top works'],
      ['Shoes', 'Our pick, once the top works'],
    ]);
    expect(v.rest).toBe('Bottom and shoes: our pick, once the top works.');
    expect(v.swap).toEqual({ label: 'Swap it for me', pieces: { layer: COAT.layer } });
    expect(v.events.map((e) => e.name)).toEqual([
      'Relaxed workplace',
      'Dinner out',
      'Meeting friends',
    ]);
  });

  it('names several pieces in one sentence, and swaps them together', () => {
    const v = view(
      { bottom: ['jeans', 'mid-wash'], footwear: ['canvas-sneaker', 'optic-white'] },
      'client',
    );
    expect(v.lead).toBe('Jeans and canvas sneakers are too casual for a client meeting.');
    expect(v.swap).toEqual({ label: 'Swap them for me', pieces: {} });
    expect(v.rows[1]?.waits).toBe('Our pick, once those work');
  });

  it('blames the colour when another would do', () => {
    const v = view({ footwear: ['suede-loafer', 'taupe'] }, 'client');
    expect(v.lead).toBe('Suede loafers in taupe are too casual for a client meeting.');
    expect(v.rows[1]?.waits).toBe('Our pick, once the shoes work');
  });

  it('gives the rule two pieces break', () => {
    const v = view({ bottom: ['jeans', 'mid-wash'], footwear: ['oxford', 'black'] }, 'none');
    expect(v.title).toBe('These don’t go together.');
    expect(v.stamp).toBe('A clash.');
    expect(v.lead).toMatch(/^The cap-toe Oxford is the most formal shoe;/);
    expect(v.rows.at(-1)?.note).toBe('Don’t go with your mid wash jeans');
    expect(v.events).toEqual([]);
    expect(
      view({ top: ['dress-shirt', 'optic-white'], bottom: ['sweatpants', 'mid-grey'] }, 'none')
        .lead,
    ).toMatch(/^The .+ and the .+ are too far apart in how dressed-up they are\.$/);
  });

  it('talks about a wedding, not about a guest', () => {
    expect(view({ bottom: ['sweatpants', 'mid-grey'] }, 'wedding').title).toBe(
      'Nothing fits for a wedding.',
    );
  });

  it('says what was swapped for what', () => {
    const on: OutfitIds = {
      layer: ['sport-coat', 'navy'],
      top: ['ocbd', 'ecru'],
      bottom: ['chinos', 'olive'],
      footwear: ['penny-loafer', 'espresso'],
    };
    expect(swappedText(COAT, { layer: COAT.layer }, on)).toBe(
      'We swapped your navy T-shirt for an ecru casual shirt.',
    );
    expect(swappedText({ bottom: ['jeans', 'mid-wash'] }, {}, on)).toBe(
      'We swapped your mid wash jeans for olive chinos.',
    );
    expect(swappedText({ ...COAT, bottom: ['jeans', 'mid-wash'] }, {}, on)).toBe(
      'We swapped your navy T-shirt and mid wash jeans.',
    );
    expect(swappedText(COAT, { top: COAT.top }, { ...on, layer: null })).toBe(
      'We left out your navy structured blazer.',
    );
    expect(swappedText({ layer: ['suit', 'charcoal'] }, {}, { ...on, layer: null })).toBe(
      'We swapped your charcoal suit for olive chinos.',
    );
    // Back in their own piece, there's nothing to say.
    expect(swappedText({ bottom: ['chinos', 'olive'] }, {}, on)).toBeNull();
  });
});
