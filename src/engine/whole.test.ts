import { describe, expect, it } from 'vitest';
import type { Occasion } from '../data/occasions';
import { rankAll } from './enumerate';
import { failedGates } from './gates';
import { compareRanked } from './rank';
import type { EvalContext } from './rules';
import { CANON } from './score';
import { rankWhole, seedsFor } from './whole';

const ctx = (occasion: Occasion): EvalContext => ({ occasion });
const OCCASIONS: Occasion[] = [
  'lounge',
  'casual',
  'smart-casual',
  'business-casual',
  'business-formal',
  'any',
];

describe('seedsFor', () => {
  it.each(OCCASIONS)(
    'gives at most one seed per canon pair, two pins each, deterministically (%s)',
    (occasion) => {
      const seeds = seedsFor(ctx(occasion));
      expect(seeds).toEqual(seedsFor(ctx(occasion)));
      const ids = seeds.flatMap((s) => s.pairIds);
      expect(new Set(ids).size).toBe(ids.length);
      expect(new Set(seeds.map((s) => JSON.stringify(s.chosen))).size).toBe(seeds.length);
      for (const s of seeds) {
        for (const id of s.pairIds) expect(CANON.map((p) => p.id)).toContain(id);
        expect(Object.keys(s.chosen).length).toBeGreaterThanOrEqual(2);
        expect(rankAll({ chosen: s.chosen, ctx: ctx(occasion) }).size).toBeGreaterThan(0);
      }
    },
  );

  it('seeds lists in which every pair the seed claims holds near the top', () => {
    for (const occasion of OCCASIONS) {
      for (const shoeSchool of ['continental', 'english'] as const) {
        const c: EvalContext = { occasion, options: { shoeSchool, temperatureMatched: false } };
        for (const s of seedsFor(c)) {
          const list = rankAll({ chosen: s.chosen, ctx: c });
          const near = Math.min(list.size, 200);
          for (const id of s.pairIds) {
            const held = Array.from({ length: near }, (_, r) => r).some((r) =>
              list.at(r).canon.includes(id),
            );
            expect(held, `${occasion} ${shoeSchool} ${id}`).toBe(true);
          }
        }
      }
    }
  });

  it('seeds the business-formal uniform only where it can hold', () => {
    const at = (o: Occasion) => seedsFor(ctx(o)).flatMap((s) => s.pairIds);
    expect(at('business-formal')).toContain('business-formal-template');
    expect(at('casual')).not.toContain('business-formal-template');
    expect(at('smart-casual')).toContain('high-low');
  });

  it('prefers the most usual pieces for the event', () => {
    const navy = seedsFor(ctx('business-formal')).find((s) =>
      s.pairIds.includes('navy-jacket-with-grey-trousers'),
    );
    expect(navy?.chosen.layer).toEqual({ garmentId: 'sport-coat', colorId: 'navy' });
  });
});

describe('rankWhole', () => {
  it.each(['business-formal', 'smart-casual'] as const)(
    'is the seed lists merged by score, without duplicates (%s)',
    (occasion) => {
      const c = ctx(occasion);
      const merged = rankWhole(c);
      const all = seedsFor(c).flatMap((s) => {
        const l = rankAll({ chosen: s.chosen, ctx: c });
        return Array.from({ length: l.size }, (_, r) => l.at(r));
      });
      const unique = [...new Map(all.map((x) => [x.outfit.key, x])).values()].sort(compareRanked);
      expect(merged.size).toBe(unique.length);
      for (const r of [0, 1, 2, 10, 100, Math.floor(unique.length / 2), unique.length - 1]) {
        expect(merged.outfit(r).key).toBe(unique[r]?.outfit.key);
        expect(merged.at(r).rank).toBe(r);
        expect(merged.score(r)).toBeCloseTo(unique[r]?.score ?? NaN, 9);
      }
    },
  );

  it('only holds outfits that pass every gate, in score order', () => {
    const c = ctx('casual');
    const merged = rankWhole(c);
    for (let r = 0; r < Math.min(merged.size, 3000); r += 7) {
      expect(failedGates(merged.outfit(r), c)).toEqual([]);
      if (r + 1 < merged.size)
        expect(merged.score(r)).toBeGreaterThanOrEqual(merged.score(r + 1) - 1e-9);
    }
  });

  it('finds bands like any ranked list', () => {
    const merged = rankWhole(ctx('smart-casual'));
    const r = merged.nextInBand('soft', 0);
    if (r !== null) expect(merged.band(r)).toBe('soft');
    for (let i = 0; i < (r ?? 0); i++) expect(merged.band(i)).not.toBe('soft');
  });
});
