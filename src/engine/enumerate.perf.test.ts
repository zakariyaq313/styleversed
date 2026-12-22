/**
 * Guards ranking speed against regressions (CLAUDE.md §7.12). The bounds are generous, about
 * fifteen to twenty times what a desktop takes (~90 ms and ~120 ms): a slow CI runner sharing its CPU
 * with the property tests has taken 870 ms. They catch a return to rules run once per outfit, not small
 * slowdowns; `enumerate.bench` tracks those. Chosen shoes are the slowest case: every combination of
 * layer, top and bottom is then distinct.
 * `BENCH=1 pnpm exec vitest run enumerate.bench` prints more cases.
 */
import { describe, expect, it } from 'vitest';
import { rankAll } from './enumerate.ts';
import type { RankRequest } from './enumerate.ts';

const time = (request: RankRequest): { ms: number; size: number } => {
  rankAll(request); // warm up
  const t0 = performance.now();
  const { size } = rankAll(request);
  return { ms: performance.now() - t0, size };
};

describe('ranking speed with one chosen piece and no event (the worst case)', () => {
  it('a white Oxford shirt: ~396k outfits', { timeout: 60_000 }, () => {
    const { ms, size } = time({
      chosen: { top: { garmentId: 'ocbd', colorId: 'optic-white' } },
      ctx: { occasion: 'any' },
    });
    expect(size).toBeGreaterThan(380_000);
    expect(ms).toBeLessThan(2_000);
  });

  it('white leather sneakers: ~584k outfits', { timeout: 60_000 }, () => {
    const { ms, size } = time({
      chosen: { footwear: { garmentId: 'leather-sneaker', colorId: 'optic-white' } },
      ctx: { occasion: 'any' },
    });
    expect(size).toBeGreaterThan(500_000);
    expect(ms).toBeLessThan(2_000);
  });
});
