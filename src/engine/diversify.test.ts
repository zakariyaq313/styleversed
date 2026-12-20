import { describe, expect, it } from 'vitest';
import { diversify, seenApart, slotsApart } from './diversify';
import { rankAll, type RankedList, type RankRequest } from './enumerate';
import { resolve, type OutfitIds, type ResolvedOutfit } from './resolve';
import type { EvalContext } from './rules';
import { rankWhole } from './whole';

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
  it('counts the slots whose colour differs, a missing layer included', () => {
    const a = resolve({
      layer: null,
      top: ['ocbd', 'optic-white'],
      bottom: ['chinos', 'khaki'],
      footwear: ['penny-loafer', 'saddle'],
    });
    const b = resolve({
      layer: ['unstructured-blazer', 'navy'],
      top: ['ocbd', 'optic-white'],
      bottom: ['chinos', 'stone'],
      footwear: ['penny-loafer', 'saddle'],
    });
    expect(slotsApart(a, a)).toBe(0);
    expect(slotsApart(a, b)).toBe(2);
  });

  it('ignores a change of cut in the same colour, which the eye barely sees (D38)', () => {
    const chinos = resolve({
      layer: ['sport-coat', 'navy'],
      top: ['ocbd', 'optic-white'],
      bottom: ['chinos', 'khaki'],
      footwear: ['derby', 'tobacco'],
    });
    const linen = resolve({
      layer: ['unstructured-blazer', 'navy'],
      top: ['ocbd', 'optic-white'],
      bottom: ['linen-trousers', 'khaki'],
      footwear: ['penny-loafer', 'tobacco'],
    });
    expect(slotsApart(chinos, linen)).toBe(0);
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
    // A suit is one row: another suit colour is one change. Separates in the suit's colour look
    // the same; they are a change of cut (D38).
    expect(slotsApart(suit, grey)).toBe(1);
    expect(slotsApart(suit, separates)).toBe(0);
  });
});

/** The jacket's colour, or none: the piece that fills most of the figure. */
const jacketOf = (o: ResolvedOutfit): string => o.layer?.color.id ?? 'none';

/** The first screen's outfits for a ranked list. */
const firstScreen = (list: RankedList, ctx: EvalContext) =>
  diversify(list, ctx).map((r) => list.outfit(r));

describe('seenApart', () => {
  const ids: OutfitIds = {
    layer: ['sport-coat', 'navy'],
    top: ['ocbd', 'light-blue'],
    bottom: ['wool-trousers', 'mid-grey'],
    footwear: ['derby', 'espresso'],
  };
  const base = resolve(ids);

  it('counts only the jacket and the trousers: the shirt under a jacket and the shoes barely show (D40)', () => {
    const shirtAndShoes = resolve({
      layer: ['sport-coat', 'navy'],
      top: ['ocbd', 'pale-pink'],
      bottom: ['wool-trousers', 'mid-grey'],
      footwear: ['oxford', 'black'],
    });
    expect(seenApart(base, shirtAndShoes)).toBe(false);
    const jacket = resolve({ ...ids, layer: ['unstructured-blazer', 'olive'] });
    expect(seenApart(base, jacket)).toBe(true);
    const trousers = resolve({ ...ids, bottom: ['wool-trousers', 'charcoal'] });
    expect(seenApart(base, trousers)).toBe(true);
    const bare = resolve({ ...ids, layer: null });
    expect(seenApart(base, bare)).toBe(true);
  });

  it('ignores a change of cut in the same colour (D38)', () => {
    const cut = resolve({ ...ids, layer: ['unstructured-blazer', 'navy'] });
    expect(seenApart(base, cut)).toBe(false);
  });

  it('compares the top when there is no jacket: then it fills the figure', () => {
    const a = resolve({ ...ids, layer: null });
    const b = resolve({ ...ids, layer: null, top: ['ocbd', 'pale-pink'] });
    expect(seenApart(a, b)).toBe(true);
  });
});

describe('diversify', () => {
  it.each(REQUESTS)('takes the top pick first, then six in rank order (%#)', (req) => {
    const picks = diversify(rankAll(req), req.ctx);
    expect(picks).toHaveLength(6);
    expect(picks[0]).toBe(0);
    expect([...picks].sort((a, b) => a - b)).toEqual(picks);
  });

  // The owner's screenshot (2026-12-16): six navy blazers over the same grey trousers for the
  // office, meeting friends and the weekend, told apart only by the shirt and the shoes.
  describe.each([
    ['business-casual', 'the office'],
    ['smart-casual', 'meeting friends'],
    ['casual', 'the weekend'],
  ] as const)('whole outfits at %s (%s)', (occasion, event: string) => {
    const ctx: EvalContext = { occasion };
    const shown = firstScreen(rankWhole(ctx), ctx);

    it('shows six outfits that differ in what you see: the jacket, the trousers or a bare top', () => {
      expect(shown, event).toHaveLength(6);
      for (let i = 0; i < shown.length; i++) {
        for (let j = i + 1; j < shown.length; j++) {
          const [a, b] = [shown[i], shown[j]];
          if (a && b) expect(seenApart(a, b)).toBe(true);
        }
      }
    });

    it('repeats no jacket colour more than twice', () => {
      const counts = new Map<string, number>();
      for (const o of shown) counts.set(jacketOf(o), (counts.get(jacketOf(o)) ?? 0) + 1);
      counts.delete('none');
      for (const [colour, n] of counts) expect(n, colour).toBeLessThanOrEqual(2);
    });
  });

  it.each(['smart-casual', 'casual'] as const)(
    'mixes in outfits without a jacket where the event allows them (%s)',
    (occasion) => {
      const ctx: EvalContext = { occasion };
      const bare = firstScreen(rankWhole(ctx), ctx).filter((o) => !o.layer);
      expect(bare.length).toBeGreaterThanOrEqual(2);
    },
  );

  it('still fills six when your own jacket is fixed, varying the trousers', () => {
    const req = REQUESTS[3];
    if (!req) throw new Error('missing request');
    const shown = firstScreen(rankAll(req), req.ctx);
    expect(shown).toHaveLength(6);
  });

  it('looks no further than the scan when told every outfit has a jacket', () => {
    const req = REQUESTS[3];
    if (!req) throw new Error('missing request');
    const list = rankAll(req);
    let reads = 0;
    const counted = { size: list.size, outfit: (r: number) => (reads++, list.outfit(r)) };
    diversify(counted, req.ctx, { scan: 100, deep: false });
    expect(reads).toBeLessThanOrEqual(100);
  });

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
