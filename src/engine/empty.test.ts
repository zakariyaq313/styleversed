import { describe, expect, it } from 'vitest';
import type { ColorId } from '../data/colors';
import { EMPTY_SAMPLE, sampleIndices, whyEmpty, without } from './empty';
import { rankAll, type RankRequest, type SlotChoice } from './enumerate';
import type { EvalContext } from './rules';

const casual: EvalContext = { occasion: 'casual' };
const pick = (garmentId: string, colorId?: ColorId): SlotChoice =>
  colorId ? { garmentId, colorId } : { garmentId };

const TWO_ACCENTS: RankRequest = {
  chosen: { top: pick('ocbd', 'coral'), bottom: pick('chinos', 'burgundy') },
  ctx: casual,
};
const DOUBLE_DENIM: RankRequest = {
  chosen: { layer: pick('denim-jacket', 'mid-wash'), bottom: pick('jeans', 'dark-wash') },
  ctx: casual,
};

describe('whyEmpty', () => {
  it('returns null when the request has outfits', () => {
    expect(whyEmpty({ chosen: { top: pick('ocbd', 'optic-white') }, ctx: casual })).toBeNull();
  });

  it.each([
    ['two-accents', TWO_ACCENTS],
    ['double-denim-gap', DOUBLE_DENIM],
  ] as const)('names the gate that removed the most outfits (%s)', (gate, req) => {
    expect(rankAll(req).size).toBe(0);
    const why = whyEmpty(req);
    expect(why?.gate?.id).toBe(gate);
    expect(why?.gate?.share).toBeGreaterThan(0);
    expect(why?.gate?.share).toBeLessThanOrEqual(1);
  });

  const size = (chosen: RankRequest['chosen'], ctx: EvalContext) => {
    try {
      return rankAll({ chosen, ctx }).size;
    } catch {
      return 0; // nothing left chosen
    }
  };

  it('per slot, releases the colour if that is enough, else the piece; then the best slot', () => {
    for (const req of [TWO_ACCENTS, DOUBLE_DENIM]) {
      const release = whyEmpty(req)?.release;
      if (!release) throw new Error('no release');
      const best = Math.max(
        ...(['layer', 'top', 'bottom', 'footwear'] as const).map((slot) => {
          const choice = req.chosen[slot];
          if (!choice) return 0;
          const rest = without(req.chosen, slot);
          const colour =
            choice !== 'none' && choice.colorId
              ? size({ ...rest, [slot]: pick(choice.garmentId) }, req.ctx)
              : 0;
          return colour > 0 ? colour : size(rest, req.ctx);
        }),
      );
      expect(release.restores).toBe(best);
      const choice = req.chosen[release.slot];
      const chosen =
        release.what === 'colour' && choice && choice !== 'none'
          ? { ...req.chosen, [release.slot]: pick(choice.garmentId) }
          : without(req.chosen, release.slot);
      expect(size(chosen, req.ctx)).toBe(release.restores);
    }
  });

  it('suggests another colour, not another piece, when a colour is enough', () => {
    expect(whyEmpty(TWO_ACCENTS)?.release?.what).toBe('colour');
  });

  it('credits a gate with every combination it fails, formality or not', () => {
    // At smart casual some combinations also fail the formality gap; two accents still
    // fails every one of them.
    const req = { ...TWO_ACCENTS, ctx: { occasion: 'smart-casual' } as const };
    expect(rankAll(req).size).toBe(0);
    expect(whyEmpty(req)?.gate).toMatchObject({ id: 'two-accents', share: 1 });
  });

  it('samples evenly, without aliasing on the fastest-changing slot', () => {
    const indices = sampleIndices(200_000, 100_000);
    expect(new Set(indices).size).toBe(100_000);
    for (const i of indices) expect(i >= 0 && i < 200_000).toBe(true);
    for (const shoes of [2, 6, 40]) {
      expect(new Set(indices.map((i) => i % shoes)).size).toBe(shoes);
    }
    expect(sampleIndices(10, 100)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('samples a deterministic subset of a large space', () => {
    const one = whyEmpty(TWO_ACCENTS, { sample: 500 });
    expect(one).toEqual(whyEmpty(TWO_ACCENTS, { sample: 500 }));
    expect(one?.gate?.id).toBe('two-accents');
    expect(EMPTY_SAMPLE).toBeGreaterThanOrEqual(50_000);
  });
});
