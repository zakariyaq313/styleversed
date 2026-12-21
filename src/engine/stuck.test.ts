import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/occasions';
import { GARMENTS, coveredSlots } from '../data/garments';
import { rankAll } from './enumerate';
import { AVOIDABLE, DEFAULT_PREFS } from './prefs';
import { letGo, sampleIndices, whyStuck } from './stuck';
import type { EvalContext, SlotRead } from './rules';

const at = (event: string): EvalContext => {
  const occasion = EVENTS.find((e) => e.id === event)?.occasion;
  if (!occasion) throw new Error(event);
  return { occasion, event };
};
const pieces = (all: Partial<Record<SlotRead, [string, string]>>) =>
  Object.fromEntries(
    Object.entries(all).map(([slot, [garmentId, colorId]]) => [slot, { garmentId, colorId }]),
  ) as Parameters<typeof whyStuck>[0]['chosen'];

describe('why nothing goes with your pieces', () => {
  it('is nothing at all when something does', () => {
    const chosen = pieces({ layer: ['sport-coat', 'navy'] });
    expect(whyStuck({ chosen, ctx: at('office') })).toBeNull();
  });

  it('blames the piece the event rules out, and names the nearest events that take them all', () => {
    const chosen = pieces({ layer: ['sport-coat', 'navy'], top: ['crew-tee', 'navy'] });
    const stuck = whyStuck({ chosen, ctx: at('office') });
    expect(stuck?.faults).toEqual([{ slot: 'top', kind: 'casual', anyColour: true }]);
    expect(stuck?.events).toEqual(['creative', 'dinner', 'friends']);
  });

  it('blames every piece the event rules out', () => {
    const chosen = pieces({
      bottom: ['jeans', 'mid-wash'],
      footwear: ['canvas-sneaker', 'optic-white'],
    });
    expect(whyStuck({ chosen, ctx: at('client') })?.faults).toMatchObject([
      { slot: 'bottom', kind: 'casual' },
      { slot: 'footwear', kind: 'casual' },
    ]);
  });

  it('says when only the colour is too casual', () => {
    const chosen = pieces({ footwear: ['suede-loafer', 'taupe'] });
    expect(whyStuck({ chosen, ctx: at('client') })?.faults).toEqual([
      { slot: 'footwear', kind: 'casual', anyColour: false },
    ]);
  });

  it('blames one of two pieces that clash, and says with what and why', () => {
    const stuck = whyStuck({
      chosen: pieces({ bottom: ['jeans', 'mid-wash'], footwear: ['oxford', 'black'] }),
      ctx: at('none'),
    });
    expect(stuck?.faults).toHaveLength(1);
    expect(stuck?.faults[0]).toMatchObject({ slot: 'footwear', kind: 'clash', with: ['bottom'] });
    expect(stuck?.faults[0]).toHaveProperty('rule', 'veto:oxford-with-jeans');
    expect(stuck?.events).toEqual([]);
    const apart = whyStuck({
      chosen: pieces({ top: ['dress-shirt', 'optic-white'], bottom: ['sweatpants', 'mid-grey'] }),
      ctx: at('none'),
    });
    expect(apart?.faults[0]).toMatchObject({ kind: 'clash', rule: 'formality-gap' });
  });

  // So the screen never has to blame an answer from How: only the pieces.
  it('is never down to what How asks', () => {
    const colours = { ...DEFAULT_PREFS, avoid: [...AVOIDABLE] };
    for (const chosen of [
      pieces({ bottom: ['shorts', 'khaki'], footwear: ['running-sneaker', 'black'] }),
      pieces({ top: ['crew-tee', 'navy'], bottom: ['sweatpants', 'mid-grey'] }),
      pieces({ layer: ['sport-coat', 'navy'], bottom: ['chinos', 'khaki'] }),
      pieces({ layer: ['suit', 'charcoal'], footwear: ['oxford', 'black'] }),
    ]) {
      for (const { id } of EVENTS) {
        if (rankAll({ chosen, ctx: at(id) }).size === 0) continue;
        for (const prefs of [
          colours,
          ...(chosen.layer
            ? []
            : [
                { ...colours, jacket: 'jacket' as const },
                { ...colours, jacket: 'none' as const },
              ]),
        ]) {
          expect(rankAll({ chosen, ctx: { ...at(id), prefs } }).size, id).toBeGreaterThan(0);
        }
      }
    }
  });

  // Two pieces, at a few events each: what it blames is always enough, and always the least.
  it('always leaves outfits once the blamed pieces are let go', () => {
    const first = (g: (typeof GARMENTS)[number]) =>
      [g.id, g.colors[0] ?? 'navy'] as [string, string];
    let seen = 0;
    GARMENTS.forEach((a, i) => {
      const b = GARMENTS[(i * 7 + 3) % GARMENTS.length];
      if (!b || b.slot === a.slot) return;
      const suited = coveredSlots(a).length > 1 || coveredSlots(b).length > 1;
      if (suited && (a.slot === 'bottom' || b.slot === 'bottom')) return;
      const chosen = pieces({ [a.slot]: first(a), [b.slot]: first(b) });
      for (const { id } of EVENTS.filter((_, n) => (n + i) % 3 === 0)) {
        const ctx = at(id);
        const stuck = whyStuck({ chosen, ctx });
        if (!stuck) continue;
        seen++;
        const rest = letGo(
          chosen,
          stuck.faults.map((f) => f.slot),
        );
        const left = Object.keys(rest).length;
        if (left > 0)
          expect(rankAll({ chosen: rest, ctx }).size, `${a.id} ${b.id} ${id}`).toBeGreaterThan(0);
        else expect(stuck.faults).toHaveLength(2);
        for (const event of stuck.events) {
          expect(rankAll({ chosen, ctx: at(event) }).size).toBeGreaterThan(0);
        }
      }
    });
    expect(seen).toBeGreaterThan(30);
  }, 20_000);
});

describe('sampleIndices', () => {
  it('samples evenly, without aliasing on the fastest-changing slot', () => {
    const indices = sampleIndices(200_000, 100_000);
    expect(new Set(indices).size).toBe(100_000);
    for (const i of indices) expect(i >= 0 && i < 200_000).toBe(true);
    for (const shoes of [2, 6, 40]) {
      expect(new Set(indices.map((i) => i % shoes)).size).toBe(shoes);
    }
    expect(sampleIndices(10, 100)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });
});
