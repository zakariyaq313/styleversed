import { describe, expect, it } from 'vitest';
import { rankAll, type RankRequest, type RankedList } from './enumerate';
import type { ResolvedOutfit } from './resolve';
import { ALL_SLOTS, type SlotRead } from './rules';
import { swapOrder, swaps } from './swaps';

const smart = { occasion: 'smart-casual' } as const;
const same = (a: ResolvedOutfit, b: ResolvedOutfit, slot: SlotRead) =>
  a[slot]?.garment.id === b[slot]?.garment.id && a[slot]?.color.id === b[slot]?.color.id;
const outfits = (list: RankedList) => Array.from({ length: list.size }, (_, r) => list.outfit(r));

describe('swaps', () => {
  const req: RankRequest = {
    chosen: { top: { garmentId: 'ocbd', colorId: 'optic-white' } },
    ctx: smart,
  };
  const full = rankAll(req);
  const stage = full.outfit(3);

  it.each(['layer', 'bottom', 'footwear'] as const)(
    'lists the %s options with every other slot held, in rank order, the stage among them',
    (slot) => {
      const options = outfits(swaps(req, stage, slot));
      const held = ALL_SLOTS.filter((s) => s !== slot);
      for (const o of options) for (const s of held) expect(same(o, stage, s)).toBe(true);
      expect(options.map((o) => o.key)).toContain(stage.key);
      // Exactly the full list's outfits that hold the other slots, in the same order.
      const expected = outfits(full).filter((o) => held.every((s) => same(o, stage, s)));
      expect(options.map((o) => o.key)).toEqual(expected.map((o) => o.key));
    },
  );

  it('offers no jacket as a layer option when the user did not choose one', () => {
    const layered = outfits(full).find((o) => o.layer !== null);
    if (!layered) throw new Error('no layered outfit');
    expect(outfits(swaps(req, layered, 'layer')).some((o) => o.layer === null)).toBe(true);
  });

  // Ranks every smart-casual outfit with chinos: about 3 s here, over 5 s on a slow CI runner.
  it(
    "keeps the user's garment in a slot they chose it for, colours free",
    { timeout: 30_000 },
    () => {
      const chinos: RankRequest = { chosen: { bottom: { garmentId: 'chinos' } }, ctx: smart };
      const stageC = rankAll(chinos).outfit(0);
      const options = outfits(swaps(chinos, stageC, 'bottom'));
      expect(options.length).toBeGreaterThan(1);
      for (const o of options) expect(o.bottom.garment.id).toBe('chinos');
    },
  );

  it('frees the colour of a garment the user chose', () => {
    const navy: RankRequest = {
      chosen: {
        layer: { garmentId: 'sport-coat', colorId: 'navy' },
        top: { garmentId: 'ocbd', colorId: 'optic-white' },
      },
      ctx: smart,
    };
    const stageN = rankAll(navy).outfit(0);
    const options = outfits(swaps(navy, stageN, 'layer'));
    expect(new Set(options.map((o) => o.layer?.color.id)).size).toBeGreaterThan(1);
    for (const o of options) expect(o.layer?.garment.id).toBe('sport-coat');
  });

  describe('with a suit on stage', () => {
    const suitReq: RankRequest = {
      chosen: { top: { garmentId: 'dress-shirt', colorId: 'optic-white' } },
      ctx: { occasion: 'business-formal' },
    };
    const suited = outfits(rankAll(suitReq)).find((o) => o.layer?.garment.id === 'suit');
    if (!suited) throw new Error('no suited outfit');

    it('keeps the suit when another piece is swapped', () => {
      const options = outfits(swaps(suitReq, suited, 'footwear'));
      expect(options.length).toBeGreaterThan(1);
      for (const o of options) {
        expect(o.layer?.garment.id).toBe('suit');
        expect(o.layer?.color.id).toBe(suited.layer?.color.id);
        expect(same(o, suited, 'top')).toBe(true);
      }
    });

    it('offers other suits for the suit row', () => {
      const options = outfits(swaps(suitReq, suited, 'layer'));
      expect(options.length).toBeGreaterThan(1);
      for (const o of options) {
        expect(o.layer?.garment.id).toBe('suit');
        expect(same(o, suited, 'top') && same(o, suited, 'footwear')).toBe(true);
      }
      expect(new Set(options.map((o) => o.layer?.color.id)).size).toBe(options.length);
    });

    it('has no bottom row: a suit is one row', () => {
      expect(() => swaps(suitReq, suited, 'bottom')).toThrow();
    });
  });

  it.each(['layer', 'bottom', 'footwear'] as const)(
    'orders the %s options best per colour first, then the rest, each part in rank order (D38)',
    (slot) => {
      const list = swaps(req, stage, slot);
      const order = swapOrder(list, slot);
      expect([...order].sort((a, b) => a - b)).toEqual(
        Array.from({ length: list.size }, (_, r) => r),
      );
      const colour = (r: number) => list.outfit(r)[slot]?.color.id ?? 'none';
      const colours = new Set(Array.from({ length: list.size }, (_, r) => colour(r)));
      const lead = order.slice(0, colours.size);
      // One option per colour, each the best of its colour, in rank order.
      expect(new Set(lead.map(colour)).size).toBe(colours.size);
      for (const r of lead) for (let q = 0; q < r; q++) expect(colour(q)).not.toBe(colour(r));
      expect([...lead].sort((a, b) => a - b)).toEqual(lead);
      const rest = order.slice(colours.size);
      expect([...rest].sort((a, b) => a - b)).toEqual(rest);
    },
  );

  it('leads the shoe list with several colours, not five of one (D38)', () => {
    const shoes = swaps(req, full.outfit(0), 'footwear');
    const five = swapOrder(shoes, 'footwear')
      .slice(0, 5)
      .map((r) => shoes.outfit(r).footwear.color.id);
    expect(new Set(five).size).toBe(5);
  });
});
