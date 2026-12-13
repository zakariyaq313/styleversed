import { describe, expect, it } from 'vitest';
import { lowerName } from '../data/wording';
import { createService, type Shown } from '../engine/service';
import { resolve } from '../engine/resolve';
import { INITIAL_ANSWERS, type Answers } from './answers';
import {
  altCards,
  announcement,
  askOf,
  editorRows,
  emptyText,
  eventOptions,
  eyebrow,
  forText,
  ownColors,
  roughNote,
  shownText,
  tagTexts,
} from './results';

const find = (pieces: Answers['pieces'], event = 'dinner'): Answers => ({
  ...INITIAL_ANSWERS,
  step: 'results',
  path: 'find',
  event,
  pieces,
});

const whiteOxford: Answers['pieces'] = {
  top: { garmentId: 'ocbd', color: { kind: 'library', id: 'optic-white' } },
};

/** The first of a list that the test knows isn't empty. */
function first<T>(items: readonly T[]): T {
  const [item] = items;
  if (item === undefined) throw new Error('empty');
  return item;
}

function picksFor(answers: Answers): Shown[] {
  const ask = askOf(answers);
  if (!ask) throw new Error('no ask');
  const reply = createService().handle({ id: 1, kind: 'results', ask });
  if (reply.kind !== 'results') throw new Error(reply.kind);
  return reply.picks;
}

describe('askOf', () => {
  it('turns the find answers into a ranking request at the event’s occasion', () => {
    expect(askOf(find(whiteOxford))).toEqual({
      path: 'find',
      chosen: { top: { garmentId: 'ocbd', colorId: 'optic-white' } },
      ctx: { occasion: 'smart-casual' },
    });
  });

  it('leaves the colour free for “Any colour”, and judges your own colour as its pairing', () => {
    const ask = askOf(
      find({
        top: { garmentId: 'ocbd', color: null },
        footwear: {
          garmentId: 'penny-loafer',
          color: { kind: 'custom', oklch: [0.4, 0.08, 40], pairedAs: 'chocolate' },
        },
      }),
    );
    expect(ask).toMatchObject({
      chosen: {
        top: { garmentId: 'ocbd' },
        footwear: { garmentId: 'penny-loafer', colorId: 'chocolate' },
      },
    });
    expect(ask?.path === 'find' && ask.chosen.top).toEqual({ garmentId: 'ocbd' });
  });

  it('asks for whole outfits by occasion alone', () => {
    expect(askOf({ ...find({}, 'client'), path: 'whole' })).toEqual({
      path: 'whole',
      ctx: { occasion: 'business-formal' },
    });
  });

  it('has nothing to ask before the event is chosen, or on the check path', () => {
    expect(askOf({ ...find(whiteOxford), event: null })).toBeNull();
    expect(askOf({ ...find(whiteOxford), path: 'check' })).toBeNull();
    expect(askOf(find({}))).toBeNull();
  });
});

describe('ownColors', () => {
  it('shows your own colour on your piece, and on both halves of your suit', () => {
    const deep = [0.3, 0.1, 20] as const;
    expect(
      ownColors(
        find({
          layer: {
            garmentId: 'suit',
            color: { kind: 'custom', oklch: deep, pairedAs: 'burgundy' },
          },
        }),
      ),
    ).toEqual({ layer: deep, bottom: deep });
    expect(ownColors(find(whiteOxford))).toEqual({});
  });
});

describe('the stage line and tags', () => {
  it('reads like the design: best match first, then its number, out of every outfit', () => {
    expect(eyebrow(0, 214)).toBe('BEST MATCH · 01 OF 214');
    expect(eyebrow(11, 412_345)).toBe('NO. 12 OF 412,345');
  });

  it('writes the contrast band and the formality level', () => {
    expect(tagTexts({ contrast: 'high', level: 3, classic: true })).toEqual([
      'HIGH CONTRAST',
      'FORMALITY 3',
    ]);
    expect(tagTexts({ contrast: 'balanced', level: 4, classic: false })[0]).toBe('BALANCED');
  });
});

describe('alternative cards', () => {
  const answers = find(whiteOxford);
  const picks = picksFor(answers);
  const cards = altCards(picks, answers, 0);

  it('numbers each card by its rank, with its strategy, and marks the one on stage', () => {
    expect(cards).toHaveLength(6);
    expect(cards[0]?.sub).toMatch(/^01 · .+ · on stage$/);
    const second = String((picks[1]?.rank ?? 0) + 1).padStart(2, '0');
    expect(cards[1]?.sub).toMatch(new RegExp(`^${second} · `));
    expect(cards[1]?.sub).not.toMatch(/on stage/);
  });

  it('names only the suggested pieces, never yours, as “Colour garment”', () => {
    for (const card of cards) expect(card.name).not.toMatch(/casual shirt/i);
    expect(cards[0]?.name).toMatch(/^[A-Z][a-z]+( [A-Z][a-z]+)? [a-z-]/);
  });

  it('leaves out a piece that is the same in every card', () => {
    const shoes = picks.map((p) => p.ids.footwear.join('.'));
    const sameShoes = shoes.every((s) => s === shoes[0]);
    const outfit = resolve(first(picks).ids);
    const shoeText = `${outfit.footwear.color.name} ${lowerName(outfit.footwear.garment)}`;
    expect(cards[0]?.name.includes(shoeText)).toBe(!sameShoes);
  });

  it('says so when nothing differs from your own pieces', () => {
    const all = find({
      top: { garmentId: 'ocbd', color: { kind: 'library', id: 'optic-white' } },
      bottom: { garmentId: 'chinos', color: { kind: 'library', id: 'navy' } },
      footwear: { garmentId: 'penny-loafer', color: { kind: 'library', id: 'chocolate' } },
    });
    // A single card: every piece is the same in every card, so nothing is left to name.
    expect(altCards([first(picksFor(all))], all, null)[0]?.name).toBe('Your pieces as they are');
  });
});

describe('editor rows', () => {
  it('lists top, bottom, shoes and jacket as yours or suggested', () => {
    const answers = find(whiteOxford);
    const rows = editorRows(resolve(first(picksFor(answers)).ids), answers);
    expect(rows.map((r) => r.slot)).toEqual(['top', 'bottom', 'footwear', 'layer']);
    expect(rows[0]).toMatchObject({
      tag: 'Top · Yours',
      mine: true,
      text: 'Casual shirt · Optic White',
    });
    expect(rows[1]?.tag).toBe('Bottom · Suggested');
    expect(rows[2]?.tag).toBe('Shoes · Suggested');
  });

  it('shows a missing jacket as optional, and a suit as one row after the top', () => {
    const answers = find(whiteOxford);
    const noJacket = resolve({
      top: ['ocbd', 'optic-white'],
      bottom: ['chinos', 'navy'],
      footwear: ['penny-loafer', 'chocolate'],
    });
    expect(editorRows(noJacket, answers)[3]).toMatchObject({
      tag: 'Jacket · optional',
      text: 'No jacket',
      color: null,
    });
    const suited = resolve({
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      footwear: ['oxford', 'black'],
    });
    const rows = editorRows(suited, answers);
    expect(rows.map((r) => r.slot)).toEqual(['top', 'layer', 'footwear']);
    expect(rows[1]).toMatchObject({ tag: 'Suit · Suggested', text: 'Suit · Navy' });
  });

  it('names your own colour by its description', () => {
    const answers = find({
      top: {
        garmentId: 'ocbd',
        color: { kind: 'custom', oklch: [0.45, 0.15, 25], pairedAs: 'red' },
      },
    });
    const outfit = resolve({
      top: ['ocbd', 'red'],
      bottom: ['chinos', 'navy'],
      footwear: ['penny-loafer', 'chocolate'],
    });
    expect(editorRows(outfit, answers)[0]?.text).toMatch(/^Casual shirt · Your colour \(.+\)$/);
    expect(editorRows(outfit, answers)[0]?.color).toEqual([0.45, 0.15, 25]);
  });
});

describe('an empty result', () => {
  it('names the one choice to loosen and what it brings back', () => {
    expect(
      emptyText({ gate: null, release: { slot: 'footwear', what: 'colour', restores: 1234 } }),
    ).toBe('Leave your shoes’ colour open and 1,234 outfits fit.');
    expect(emptyText({ gate: null, release: { slot: 'top', what: 'piece', restores: 8 } })).toBe(
      'Leave out your top and 8 outfits fit.',
    );
    expect(emptyText(null)).toBe('Try a different piece, or a different event.');
  });
});

describe('the rough-pairing line', () => {
  it('appears only when your own colour is far from every named colour', () => {
    const far = find({
      top: {
        garmentId: 'ocbd',
        color: { kind: 'custom', oklch: [0.85, 0.3, 140], pairedAs: 'sage' },
      },
    });
    expect(roughNote(far)).toBe(
      'Your casual shirt’s colour isn’t close to any colour our rules know, so these pairings are approximate.',
    );
    const close = find({
      top: {
        garmentId: 'ocbd',
        color: { kind: 'custom', oklch: [0.97, 0.005, 110], pairedAs: 'optic-white' },
      },
    });
    expect(roughNote(close)).toBeNull();
    expect(roughNote(find(whiteOxford))).toBeNull();
  });
});

describe('words around the list', () => {
  it('says what the list is for', () => {
    expect(forText(find(whiteOxford))).toBe('For your Optic White casual shirt at Dinner out.');
    expect(forText(find({ top: { garmentId: 'ocbd', color: null } }, 'none'))).toBe(
      'For your casual shirt.',
    );
    expect(forText({ ...find({}, 'client'), path: 'whole' })).toBe('For Client meeting.');
  });

  it('counts what See all is showing', () => {
    expect(shownText(20, 1234, null)).toBe('Showing 20 of 1,234');
    expect(shownText(40, 1234, 'soft')).toBe('Showing 40 soft-contrast outfits');
    expect(shownText(3, 1234, 'balanced')).toBe('Showing 3 balanced outfits');
  });

  it('announces a new result by its name, its pieces and the alternatives', () => {
    expect(announcement(first(picksFor(find(whiteOxford))), 5)).toMatch(
      /^[A-Z].+: optic white casual shirt, .+\. 5 alternatives\.$/,
    );
  });

  it('offers every event with its level, and “No particular event” alone', () => {
    const options = eventOptions();
    expect(options).toHaveLength(13);
    expect(options[0]).toEqual({ value: 'office', text: 'Everyday office · Business casual' });
    expect(options.at(-1)).toEqual({ value: 'none', text: 'No particular event' });
  });
});
