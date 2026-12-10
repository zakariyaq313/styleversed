import { describe, expect, it } from 'vitest';
import { explain } from './explain';
import { failedGates } from './gates';
import { resolve, type PieceIds } from './resolve';
import { pieceName, type EvalContext } from './rules';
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
      'A charcoal suit with a light blue formal shirt and black closed formal lace-ups: the business-formal uniform.',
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
      /^The coral formal shirt is the only colour; navy formal trousers and espresso open formal lace-ups keep everything around it quiet\.$/,
    );
  });

  it('gives the best positive term as the note, as its rule wrote it', () => {
    const ctx: EvalContext = { occasion: 'smart-casual' };
    const o = outfit(
      null,
      ['ocbd', 'optic-white'],
      ['chinos', 'khaki'],
      ['penny-loafer', 'cognac'],
    );
    const e = explained(o, ctx);
    expect(e.reason).toBe(
      'The optic white casual shirt and khaki chinos sit a moderate step apart in lightness.',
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
      'Denim works like a neutral, so the optic white casual shirt sits easily on the indigo rinse jeans.',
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
      /^A navy suit with an optic white formal shirt /,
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
