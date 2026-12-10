/**
 * Guards ranking speed against regressions (CLAUDE.md §7.12). The bounds are generous, about
 * eight to ten times what a desktop takes (session 7b: ~90 ms and ~120 ms), so a slow or busy CI
 * runner doesn't fail them, while session 7's code (~1.3 s with shoes chosen) would. Chosen shoes are the slowest case: every layer, top and bottom combination
 * is then distinct. `BENCH=1 pnpm exec vitest run enumerate.bench` prints more cases.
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
  it('a white Oxford shirt: ~424k outfits', { timeout: 60_000 }, () => {
    const { ms, size } = time({
      chosen: { top: { garmentId: 'ocbd', colorId: 'optic-white' } },
      ctx: { occasion: 'any' },
    });
    expect(size).toBeGreaterThan(400_000);
    expect(ms).toBeLessThan(1_000);
  });

  it('white leather sneakers: ~584k outfits', { timeout: 60_000 }, () => {
    const { ms, size } = time({
      chosen: { footwear: { garmentId: 'leather-sneaker', colorId: 'optic-white' } },
      ctx: { occasion: 'any' },
    });
    expect(size).toBeGreaterThan(500_000);
    expect(ms).toBeLessThan(1_000);
  });
});
