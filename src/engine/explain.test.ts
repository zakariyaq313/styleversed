import { describe, expect, it } from 'vitest';
import { explain } from './explain';
import { failedGates } from './gates';
import { resolve, type PieceIds } from './resolve';
import { pieceName, type EvalContext } from './rules';
import { rankAll } from './enumerate';
import { scoreOutfit } from './score';

const outfit = (
  layer: PieceIds | null,
  top: PieceIds,
  bottom: PieceIds | null,
  footwear: PieceIds,
) => resolve({ layer, top, bottom, footwear });
const explained = (o: ReturnType<typeof outfit>, ctx: EvalContext) =>
  explain(scoreOutfit(o, ctx), ctx);

describe('pieceName', () => {
  it('names a piece by its library colour and plain garment name, lowercased for a sentence', () => {
    const o = outfit(null, ['ocbd', 'optic-white'], ['chinos', 'khaki'], ['chelsea-boot', 'black']);
    expect(pieceName(o.top)).toBe('optic white casual shirt');
    expect(pieceName(o.footwear, { plural: true })).toBe('black leather Chelsea boots');
  });

  it('keeps the capital a garment needs mid-sentence', () => {
    const o = outfit(
      null,
      ['crew-tee', 'navy'],
      ['jeans', 'indigo-rinse'],
      ['leather-sneaker', 'optic-white'],
    );
    expect(pieceName(o.top)).toBe('navy T-shirt');
  });
});

describe('notes about shoes', () => {
  it('name the shoes in the plural', () => {
    const o = outfit(
      null,
      ['dress-shirt', 'optic-white'],
      ['wool-trousers', 'charcoal'],
      ['derby', 'tan'],
    );
    const notes = failedGates(o, { occasion: 'business-formal' }).map((r) => r.note ?? '');
    expect(notes.find((n) => n.includes('too light'))).toMatch(
      /^The tan open formal lace-ups are too light/,
    );
  });
});

describe('explain', () => {
  it('gives the strategy, one sentence and the tags', () => {
    const ctx: EvalContext = { occasion: 'business-formal' };
    const o = outfit(['suit', 'charcoal'], ['dress-shirt', 'light-blue'], null, [
      'oxford',
      'black',
    ]);
    const e = explained(o, ctx);
    expect(e.strategy).toEqual({ id: 'business-classic', name: 'Business Classic' });
    expect(e.reason).toBe(
      'The business-formal uniform: a charcoal suit with a light blue formal shirt and black closed formal lace-ups.',
    );
    expect(e.tags).toEqual({ contrast: 'high', level: 5, classic: true });
  });

  it('names the one colour in a Colour Pop and everything around it', () => {
    const ctx: EvalContext = { occasion: 'business-casual' };
    const o = outfit(
      null,
      ['dress-shirt', 'coral'],
      ['wool-trousers', 'navy'],
      ['derby', 'espresso'],
    );
    expect(explained(o, ctx).reason).toMatch(
      /^One colour: the coral formal shirt, with the navy formal trousers and espresso open formal lace-ups kept quiet around it\.$/,
    );
  });

  it('gives the best positive term as the note, as its rule wrote it', () => {
    const ctx: EvalContext = { occasion: 'smart-casual' };
    const o = outfit(
      null,
      ['ocbd', 'optic-white'],
      ['chinos', 'khaki'],
      ['penny-loafer', 'saddle'],
    );
    const e = explained(o, ctx);
    expect(e.reason).toBe(
      'Easy contrast: an optic white casual shirt a step lighter than the khaki chinos.',
    );
    expect(e.note).toBe('Classic pairing: light trousers with tan or mid-brown shoes.');
    expect(e.tags.classic).toBe(true);
  });

  it('has no note when no term is positive', () => {
    const ctx: EvalContext = { occasion: 'smart-casual' };
    const o = outfit(
      null,
      ['ocbd', 'optic-white'],
      ['jeans', 'indigo-rinse'],
      ['chukka', 'chocolate'],
    );
    const s = scoreOutfit(o, ctx);
    const e = explain({ ...s, terms: s.terms.filter((t) => t.score < 0) }, ctx);
    expect(e.reason).toBe(
      'Denim works as a neutral: the optic white casual shirt sits easily on the indigo rinse jeans.',
    );
    expect(e).not.toHaveProperty('note');
  });

  it('does not repeat the canon pair a strategy is named after', () => {
    const ctx: EvalContext = { occasion: 'business-formal' };
    const o = outfit(['suit', 'charcoal'], ['dress-shirt', 'light-blue'], null, [
      'oxford',
      'black',
    ]);
    expect(explained(o, ctx).note ?? '').not.toMatch(/business-formal uniform/);
  });

  it('uses "an" before a vowel sound', () => {
    const formal: EvalContext = { occasion: 'business-formal' };
    const white = outfit(['suit', 'navy'], ['dress-shirt', 'optic-white'], null, [
      'oxford',
      'black',
    ]);
    expect(explained(white, formal).reason).toMatch(
      /^The business-formal uniform: a navy suit with an optic white formal shirt /,
    );
    const olive = outfit(
      ['unstructured-blazer', 'olive'],
      ['ocbd', 'optic-white'],
      ['chinos', 'stone'],
      ['leather-sneaker', 'optic-white'],
    );
    expect(explained(olive, { occasion: 'smart-casual' }).reason).toMatch(
      /^An olive soft blazer over /,
    );
  });

  it('names High-Low by its tailored piece over the casual base', () => {
    const ctx: EvalContext = { occasion: 'smart-casual' };
    const o = outfit(
      ['unstructured-blazer', 'navy'],
      ['ocbd', 'optic-white'],
      ['chinos', 'olive'],
      ['leather-sneaker', 'ecru'],
    );
    expect(explained(o, ctx).reason).toBe(
      'A navy soft blazer over olive chinos and ecru leather sneakers: one tailored piece lifts a casual base.',
    );
  });

  it('splits the sentence into the effect and the detail, which the screen joins round the event', () => {
    const ctx: EvalContext = { occasion: 'smart-casual' };
    const o = outfit(
      ['sport-coat', 'navy'],
      ['ocbd', 'optic-white'],
      ['chinos', 'khaki'],
      ['derby', 'tobacco'],
    );
    const e = explained(o, ctx);
    expect(e.effect).toBe('Easy contrast');
    expect(e.detail).toBe(
      'an optic white casual shirt a step lighter than the khaki chinos, under a navy structured blazer',
    );
    expect(e.reason).toBe(`${e.effect}: ${e.detail}.`);
  });

  it('names the jacket the top and bottom sit under (D39)', () => {
    const ctx: EvalContext = { occasion: 'smart-casual' };
    const high = outfit(
      ['unstructured-blazer', 'olive'],
      ['ocbd', 'optic-white'],
      ['wool-trousers', 'mid-grey'],
      ['oxford', 'espresso'],
    );
    expect(explained(high, ctx).reason).toBe(
      'A crisp light-dark split: the optic white casual shirt against the mid grey formal trousers, under an olive soft blazer.',
    );
    const soft = outfit(
      ['sport-coat', 'camel'],
      ['ocbd', 'optic-white'],
      ['wool-trousers', 'light-grey'],
      ['oxford', 'espresso'],
    );
    expect(explained(soft, ctx).reason).toBe(
      'Soft and quiet: the optic white casual shirt and light grey formal trousers are close in lightness, under a camel structured blazer.',
    );
  });

  it('says which of the top and bottom is lighter', () => {
    const ctx: EvalContext = { occasion: 'smart-casual' };
    const list = rankAll({ chosen: { bottom: { garmentId: 'chinos', colorId: 'khaki' } }, ctx });
    let seen = { lighter: 0, darker: 0 };
    for (let r = 0; r < Math.min(list.size, 3000); r++) {
      const o = list.outfit(r);
      const e = explain(scoreOutfit(o, ctx), ctx);
      if (e.strategy.id !== 'balanced') continue;
      const way = o.top.color.oklch[0] > o.bottom.color.oklch[0] ? 'lighter' : 'darker';
      expect(e.detail).toContain(`a step ${way} than the`);
      seen = { ...seen, [way]: seen[way] + 1 };
    }
    expect(seen.lighter).toBeGreaterThan(0);
    expect(seen.darker).toBeGreaterThan(0);
  });

  it('does not put a suit over its own trousers', () => {
    const ctx: EvalContext = { occasion: 'business-casual' };
    const o = outfit(['suit', 'navy'], ['polo', 'optic-white'], null, ['penny-loafer', 'tobacco']);
    expect(explained(o, ctx).reason).not.toMatch(/under a navy suit/);
  });

  it('every strategy reads as one sentence with no doubled punctuation', () => {
    const ctx: EvalContext = { occasion: 'smart-casual' };
    const cases = [
      outfit(
        ['unstructured-blazer', 'navy'],
        ['ocbd', 'optic-white'],
        ['jeans', 'indigo-rinse'],
        ['leather-sneaker', 'optic-white'],
      ),
      outfit(
        ['unstructured-blazer', 'navy'],
        ['ocbd', 'optic-white'],
        ['wool-trousers', 'mid-grey'],
        ['penny-loafer', 'tobacco'],
      ),
      outfit(
        ['unstructured-blazer', 'olive'],
        ['ocbd', 'optic-white'],
        ['chinos', 'stone'],
        ['suede-loafer', 'snuff'],
      ),
      outfit(
        ['chore-jacket', 'chocolate'],
        ['crew-knit', 'camel'],
        ['chinos', 'tan'],
        ['chukka', 'snuff'],
      ),
    ];
    const ids = cases.map((o) => {
      const e = explained(o, ctx);
      expect(e.reason).toMatch(/^[A-Z][^.]*\.$/);
      return e.strategy.id;
    });
    expect(ids).toEqual(['high-low', 'high-contrast', 'soft-contrast', 'tonal']);
  });
});
