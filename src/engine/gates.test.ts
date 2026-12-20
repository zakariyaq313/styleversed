import { describe, expect, it } from 'vitest';
import type { Occasion } from '../data/occasions.ts';
import { BAD_GATED, BAD_SCORED, GOOD } from './golden.fixtures.ts';
import { GATES, failedGates } from './gates.ts';
import { resolve } from './resolve.ts';
import type { OutfitIds } from './resolve.ts';

const fails = (ids: OutfitIds, occasion: Occasion = 'any') =>
  failedGates(resolve(ids), { occasion }).map((r) => r.ruleId);

const shirtChinos = (
  top: string,
  bottom: string,
  shoes: readonly [string, string] = ['penny-loafer', 'espresso'],
) => ({ top: ['ocbd', top], bottom: ['chinos', bottom], footwear: shoes }) as const;

describe('golden fixtures', () => {
  it.each(GOOD.map((f) => [f.name, f] as const))('%s passes every gate', (_n, f) => {
    expect(fails(f.ids, f.occasion)).toEqual([]);
  });

  it.each(BAD_GATED.map((f) => [f.name, f] as const))('%s fails its gate', (_n, f) => {
    expect(fails(f.ids, f.occasion)).toContain(f.gate);
  });

  it.each(BAD_SCORED.map((f) => [f.name, f] as const))(
    '%s passes the gates (scoring catches it)',
    (_n, f) => {
      expect(fails(f.ids, f.occasion)).toEqual([]);
    },
  );
});

describe('gates', () => {
  it('label every gate with its school and kind', () => {
    for (const gate of GATES) {
      expect(['consensus', 'one-school', 'heuristic']).toContain(gate.school);
      expect(gate.kind).toBe('gate');
    }
    expect(new Set(GATES.map((g) => g.id)).size).toBe(GATES.length);
  });

  it('R1: lets a pastel shirt stand alone with neutral trousers, but not an accent on neutral-free clothing', () => {
    expect(fails(shirtChinos('pale-pink', 'stone'))).toEqual([]);
    expect(fails(shirtChinos('coral', 'stone'))).toEqual([]);
    expect(
      fails({
        top: ['crew-tee', 'coral'],
        bottom: ['chinos', 'rust'],
        footwear: ['leather-sneaker', 'optic-white'],
      }),
    ).toContain('two-accents');
  });

  it('R1: needs all but one clothing slot neutral', () => {
    // rust (accent) + pale pink (soft accent) + stone (neutral): one neutral out of three slots
    const ids = {
      layer: ['chore-jacket', 'rust'],
      top: ['ocbd', 'pale-pink'],
      bottom: ['chinos', 'stone'],
      footwear: ['penny-loafer', 'espresso'],
    } as const;
    expect(fails(ids)).toContain('too-few-neutrals');
  });

  it('R5: double denim needs a clear lightness gap', () => {
    const denim = (jacket: string, jeans: string) =>
      ({
        layer: ['denim-jacket', jacket],
        top: ['crew-tee', 'optic-white'],
        bottom: ['jeans', jeans],
        footwear: ['canvas-sneaker', 'optic-white'],
      }) as const;
    expect(fails(denim('light-wash', 'mid-wash'))).toEqual([]);
    expect(fails(denim('mid-wash', 'dark-wash'))).toContain('double-denim-gap');
  });

  it('R7: allows pieces one level apart and blocks two', () => {
    expect(
      fails({
        top: ['crew-tee', 'ecru'],
        bottom: ['jeans', 'indigo-rinse'],
        footwear: ['penny-loafer', 'espresso'],
      }),
    ).toEqual([]);
    expect(
      fails({
        top: ['crew-tee', 'ecru'],
        bottom: ['sweatpants', 'light-grey'],
        footwear: ['penny-loafer', 'espresso'],
      }),
    ).toContain('formality-gap');
  });

  it('R7: allows a piece one level off the event and blocks two', () => {
    const tee = {
      top: ['crew-tee', 'optic-white'],
      bottom: ['chinos', 'navy'],
      footwear: ['leather-sneaker', 'optic-white'],
    } as const;
    expect(fails(tee, 'smart-casual')).toEqual([]);
    expect(fails(tee, 'business-formal')).toContain('outside-event');
  });

  it('N6: blocks tan and saddle under dark tailoring, allows mid brown only up to level 4', () => {
    const wool = (shoe: string) =>
      ({
        top: ['dress-shirt', 'optic-white'],
        bottom: ['wool-trousers', 'navy'],
        footwear: ['derby', shoe],
      }) as const;
    expect(fails(wool('chocolate'), 'business-formal')).toEqual([]);
    expect(fails(wool('oxblood'), 'business-formal')).toEqual([]);
    expect(fails(wool('tobacco'), 'business-casual')).toEqual([]);
    expect(fails(wool('tobacco'), 'business-formal')).toContain('light-shoe-dark-tailoring');
    expect(fails(wool('saddle'), 'business-casual')).toContain('light-shoe-dark-tailoring');
  });

  it('N6: leaves sneakers to the vetoes and scores', () => {
    expect(
      fails(
        {
          layer: ['unstructured-blazer', 'mid-grey'],
          top: ['ocbd', 'optic-white'],
          bottom: ['wool-trousers', 'navy'],
          footwear: ['leather-sneaker', 'optic-white'],
        },
        'smart-casual',
      ),
    ).toEqual([]);
  });

  it('R9: blocks brown shoes with black tailoring but not with black jeans', () => {
    expect(
      fails({
        top: ['dress-shirt', 'optic-white'],
        bottom: ['wool-trousers', 'black'],
        footwear: ['derby', 'espresso'],
      }),
    ).toContain('brown-with-black-tailoring');
    expect(
      fails({
        top: ['crew-tee', 'optic-white'],
        bottom: ['jeans', 'black'],
        footwear: ['chelsea-boot', 'espresso'],
      }),
    ).toEqual([]);
  });

  it('lets a pick-only colour through: it is scored, not gated (D17)', () => {
    expect(
      fails({
        top: ['ocbd', 'black'],
        bottom: ['chinos', 'stone'],
        footwear: ['penny-loafer', 'espresso'],
      }),
    ).toEqual([]);
  });

  it('explains every failure in a sentence', () => {
    const ids = {
      layer: ['suit', 'black'],
      top: ['crew-tee', 'rust'],
      bottom: null,
      footwear: ['canvas-sneaker', 'optic-white'],
    } as const;
    const results = failedGates(resolve(ids), { occasion: 'business-formal' });
    expect(results.length).toBeGreaterThanOrEqual(3);
    for (const r of results) expect(r.note, r.ruleId).toMatch(/^[A-Z].*\.$/);
  });
});

describe('shorts with tailoring (owner decision 2026-12-13)', () => {
  const shorts = (layer: string | null, shoes: readonly [string, string]): OutfitIds => ({
    layer: layer ? [layer, 'navy'] : null,
    top: ['ocbd', 'optic-white'],
    bottom: ['shorts', 'khaki'],
    footwear: shoes,
  });

  it('blocks shorts with a structured or a soft blazer', () => {
    expect(fails(shorts('sport-coat', ['penny-loafer', 'tobacco']))).toContain(
      'veto:shorts-with-tailored-jacket',
    );
    expect(fails(shorts('unstructured-blazer', ['penny-loafer', 'tobacco']))).toContain(
      'veto:shorts-with-tailored-jacket',
    );
  });

  it('blocks shorts with the open formal lace-up, as with the closed one', () => {
    expect(fails(shorts(null, ['derby', 'tobacco']))).toContain('veto:derby-with-shorts');
    expect(fails(shorts(null, ['oxford', 'tobacco']))).toContain('veto:oxford-with-shorts');
  });

  it('still allows shorts with loafers, and with a casual jacket', () => {
    expect(fails(shorts(null, ['penny-loafer', 'tobacco']))).toEqual([]);
    expect(fails(shorts('chore-jacket', ['suede-loafer', 'tobacco']))).toEqual([]);
  });
});
