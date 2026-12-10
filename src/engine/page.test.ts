import { describe, expect, it } from 'vitest';
import { rankAll, type RankRequest } from './enumerate';
import { PAGE_SIZE, page, type PageQuery } from './page';

const SUIT: RankRequest = {
  chosen: { layer: { garmentId: 'suit', colorId: 'navy' } },
  ctx: { occasion: 'business-formal' },
};

const all = (list: ReturnType<typeof rankAll>, query: Omit<PageQuery, 'from'> = {}) => {
  const ranks: number[] = [];
  let from: number | null = 0;
  while (from !== null) {
    const p = page(list, { ...query, from });
    expect(p.ranks.length).toBeLessThanOrEqual(query.size ?? PAGE_SIZE);
    ranks.push(...p.ranks);
    from = p.next;
  }
  return ranks;
};

describe('page', () => {
  it('pages through the list in rank order, 20 at a time', () => {
    const list = rankAll(SUIT);
    expect(list.size).toBeGreaterThan(40);
    expect(page(list, {})).toEqual({ ranks: Array.from({ length: 20 }, (_, i) => i), next: 20 });
    expect(page(list, { from: 20 }).ranks[0]).toBe(20);
  });

  it('reaches every outfit exactly once, then stops', () => {
    const list = rankAll(SUIT);
    expect(all(list)).toEqual(Array.from({ length: list.size }, (_, i) => i));
  });

  it('filters by contrast band, and the three bands partition the list', () => {
    const list = rankAll(SUIT);
    const bands = (['high', 'balanced', 'soft'] as const).map((band) => {
      const ranks = all(list, { band, size: 7 });
      for (const r of ranks) expect(list.band(r)).toBe(band);
      expect([...ranks].sort((a, b) => a - b)).toEqual(ranks);
      return ranks;
    });
    expect(bands.flat().sort((a, b) => a - b)).toEqual(
      Array.from({ length: list.size }, (_, i) => i),
    );
  });

  it('rejects a cursor outside the list', () => {
    const list = rankAll(SUIT);
    for (const from of [-3, 0.5, Number.NaN, list.size + 1]) {
      expect(() => page(list, { from })).toThrow(RangeError);
      expect(() => page(list, { from, band: 'soft' })).toThrow(RangeError);
    }
  });

  it('returns an empty last page with no cursor past the end', () => {
    const list = rankAll(SUIT);
    expect(page(list, { from: list.size })).toEqual({ ranks: [], next: null });
  });
});
