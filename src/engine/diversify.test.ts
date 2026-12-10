import { describe, expect, it } from 'vitest';
import { diversify, distinct, slotsApart } from './diversify';
import { rankAll, type RankRequest } from './enumerate';
import { resolve } from './resolve';
import type { EvalContext } from './rules';
import { strategyOf } from './strategies';

const smart: EvalContext = { occasion: 'smart-casual' };
const OCBD: RankRequest = {
  chosen: { top: { garmentId: 'ocbd', colorId: 'optic-white' } },
  ctx: smart,
};
const REQUESTS: RankRequest[] = [
  OCBD,
  {
    chosen: { top: { garmentId: 'dress-shirt', colorId: 'coral' } },
    ctx: { occasion: 'business-casual' },
  },
  { chosen: { bottom: { garmentId: 'chinos', colorId: 'olive' } }, ctx: { occasion: 'casual' } },
  {
    chosen: { layer: { garmentId: 'suit', colorId: 'navy' } },
    ctx: { occasion: 'business-formal' },
  },
  { chosen: { footwear: { garmentId: 'leather-sneaker', colorId: 'optic-white' } }, ctx: smart },
];

describe('slotsApart', () => {
  it('counts the slots whose garment or colour differ, a missing layer included', () => {
    const a = resolve({
      layer: null,
      top: ['ocbd', 'optic-white'],
      bottom: ['chinos', 'khaki'],
      footwear: ['penny-loafer', 'cognac'],
    });
    const b = resolve({
      layer: ['unstructured-blazer', 'navy'],
      top: ['ocbd', 'optic-white'],
      bottom: ['chinos', 'stone'],
      footwear: ['penny-loafer', 'cognac'],
    });
    expect(slotsApart(a, a)).toBe(0);
    expect(slotsApart(a, b)).toBe(2);
  });

  it('counts a suit as one piece, as the editor shows it', () => {
    const suit = resolve({
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      bottom: null,
      footwear: ['oxford', 'black'],
    });
    const grey = resolve({
      layer: ['suit', 'charcoal'],
      top: ['dress-shirt', 'optic-white'],
      bottom: null,
      footwear: ['oxford', 'black'],
    });
    const separates = resolve({
      layer: ['sport-coat', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      bottom: ['wool-trousers', 'navy'],
      footwear: ['oxford', 'black'],
    });
    // A suit is one row: another suit colour is one change; separates replace both its slots.
    expect(slotsApart(suit, grey)).toBe(1);
    expect(slotsApart(suit, separates)).toBe(2);
  });
});

describe('diversify', () => {
  it.each(REQUESTS)(
    'takes the top pick, then each first rank distinct from all shown (%#)',
    (req) => {
      const list = rankAll(req);
      const picks = diversify(list, req.ctx);
      expect(picks).toHaveLength(6);
      expect(picks[0]).toBe(0);
      const shown = [{ o: list.outfit(0), s: strategyOf(list.outfit(0), req.ctx).id }];
      for (const rank of picks.slice(1)) {
        const last = picks[shown.length - 1] ?? 0;
        for (let r = last + 1; r < rank; r++) {
          const o = list.outfit(r);
          expect(shown.every((x) => distinct(o, strategyOf(o, req.ctx).id, x.o, x.s))).toBe(false);
        }
        const o = list.outfit(rank);
        const s = strategyOf(o, req.ctx).id;
        expect(shown.every((x) => distinct(o, s, x.o, x.s))).toBe(true);
        shown.push({ o, s });
      }
    },
  );

  it('is deterministic', () => {
    const req = OCBD;
    expect(diversify(rankAll(req), req.ctx)).toEqual(diversify(rankAll(req), req.ctx));
  });

  it('fills by rank when too few qualify within the scan', () => {
    const req = OCBD;
    const list = rankAll(req);
    // Only ranks 0–2 are scanned; the rest are the lowest ranks not yet shown.
    expect(diversify(list, req.ctx, { scan: 3 })).toEqual([0, 1, 2, 3, 4, 5]);
    const one = diversify(list, req.ctx, { scan: 40 });
    expect(one).toHaveLength(6);
    expect([...one].sort((a, b) => a - b)).toEqual(one);
  });

  it('shows everything when the list is shorter than six', () => {
    const list = { size: 2, outfit: (r: number) => rankAll(OCBD).outfit(r) };
    expect(diversify(list, smart)).toEqual([0, 1]);
    expect(diversify({ size: 0, outfit: list.outfit }, smart)).toEqual([]);
  });
});
