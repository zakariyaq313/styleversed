import { describe, expect, it } from 'vitest';
import { rankAll } from './enumerate';
import { createService, type Ask } from './service';

const find: Ask = {
  path: 'find',
  chosen: { top: { garmentId: 'ocbd', colorId: 'optic-white' } },
  ctx: { occasion: 'smart-casual' },
};

describe('the engine service', () => {
  it('answers a find with the size, the first screen explained and its timing', () => {
    const service = createService();
    const res = service.handle({ id: 1, kind: 'results', ask: find });
    if (res.kind !== 'results') throw new Error(res.kind);
    expect(res.size).toBe(rankAll(find).size);
    expect(res.picks).toHaveLength(6);
    expect(res.picks[0]?.rank).toBe(0);
    expect(res.picks[0]?.strategy.name.length).toBeGreaterThan(0);
    expect(res.picks[0]?.reason).toMatch(/\.$/);
    expect(res.picks[0]?.ids.top).toEqual(['ocbd', 'optic-white']);
    expect(res.empty).toBeNull();
    expect(res.ms).toBeGreaterThanOrEqual(0);
    // Plain data: it survives structured cloning to and from a worker.
    expect(structuredClone(res)).toEqual(res);
  });

  it('pages and swaps against the current list', () => {
    const service = createService();
    const res = service.handle({ id: 1, kind: 'results', ask: find });
    if (res.kind !== 'results') throw new Error(res.kind);
    const page = service.handle({
      id: 2,
      kind: 'page',
      listId: res.listId,
      query: { band: 'soft' },
    });
    if (page.kind !== 'page') throw new Error(page.kind);
    expect(page.rows).toHaveLength(20);
    for (const row of page.rows) expect(row.tags.contrast).toBe('soft');
    const stage = res.picks[0]?.ids;
    if (!stage) throw new Error('no stage');
    const swaps = service.handle({
      id: 3,
      kind: 'swaps',
      listId: res.listId,
      stage,
      slot: 'footwear',
      limit: 5,
    });
    if (swaps.kind !== 'swaps') throw new Error(swaps.kind);
    expect(swaps.rows).toHaveLength(5);
    expect(swaps.size).toBeGreaterThan(5);
    for (const row of swaps.rows) expect(row.ids.top).toEqual(stage.top);
  });

  it('refuses a page for a list that has been replaced', () => {
    const service = createService();
    const first = service.handle({ id: 1, kind: 'results', ask: find });
    service.handle({ id: 2, kind: 'results', ask: { ...find, ctx: { occasion: 'casual' } } });
    if (first.kind !== 'results') throw new Error(first.kind);
    const stale = service.handle({ id: 3, kind: 'page', listId: first.listId, query: {} });
    expect(stale).toMatchObject({ kind: 'error', id: 3, replaced: true });
    expect(stale.kind === 'error' && stale.message).toMatch(/replaced/);
    const swapStale = service.handle({
      id: 4,
      kind: 'swaps',
      listId: first.listId,
      stage: first.picks[0]?.ids ?? {
        layer: null,
        top: ['ocbd', 'optic-white'],
        bottom: null,
        footwear: ['derby', 'black'],
      },
      slot: 'footwear',
    });
    expect(swapStale).toMatchObject({ kind: 'error', replaced: true });
  });

  it('ranks a whole outfit from nothing chosen', () => {
    const res = createService().handle({
      id: 1,
      kind: 'results',
      ask: { path: 'whole', ctx: { occasion: 'business-formal' } },
    });
    if (res.kind !== 'results') throw new Error(res.kind);
    expect(res.size).toBeGreaterThan(1000);
    expect(res.picks).toHaveLength(6);
  });

  it('explains an empty result', () => {
    const res = createService().handle({
      id: 1,
      kind: 'results',
      ask: {
        path: 'find',
        chosen: {
          top: { garmentId: 'ocbd', colorId: 'coral' },
          bottom: { garmentId: 'chinos', colorId: 'burgundy' },
        },
        ctx: { occasion: 'casual' },
      },
    });
    if (res.kind !== 'results') throw new Error(res.kind);
    expect(res.size).toBe(0);
    expect(res.picks).toEqual([]);
    expect(res.empty?.gate?.id).toBe('two-accents');
  });

  it('checks an outfit', () => {
    const res = createService().handle({
      id: 1,
      kind: 'check',
      outfit: {
        layer: null,
        top: ['crew-tee', 'optic-white'],
        bottom: ['chinos', 'khaki'],
        footwear: ['derby', 'black'],
      },
      ctx: { occasion: 'business-casual' },
    });
    if (res.kind !== 'check') throw new Error(res.kind);
    expect(res.verdict.issues.length).toBe(2);
    expect(structuredClone(res)).toEqual(res);
  });

  it('turns a thrown error into an error response, never a crash', () => {
    const res = createService().handle({
      id: 9,
      kind: 'results',
      ask: { path: 'find', chosen: {}, ctx: { occasion: 'casual' } },
    });
    expect(res).toMatchObject({ kind: 'error', id: 9 });
  });
});
