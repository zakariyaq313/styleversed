import { describe, expect, it } from 'vitest';
import { createClient, Superseded, type EngineClient, type WorkerLike } from './client';
import { createService, type Ask, type Message, type Reply } from './service';

/** A worker stand-in: the real service, answering asynchronously like postMessage does. */
function fakeWorker(): WorkerLike & { terminated: boolean; posted: number } {
  const service = createService();
  const worker = {
    terminated: false,
    posted: 0,
    onmessage: null as ((e: { data: Reply }) => void) | null,
    onerror: null as ((e: unknown) => void) | null,
    postMessage(m: Message) {
      worker.posted++;
      setTimeout(
        () => worker.onmessage?.({ data: structuredClone(service.handle(structuredClone(m))) }),
        0,
      );
    },
    terminate() {
      worker.terminated = true;
    },
  };
  return worker;
}

const find: Ask = {
  path: 'find',
  chosen: { top: { garmentId: 'ocbd', colorId: 'optic-white' } },
  ctx: { occasion: 'smart-casual' },
};

const OUTFIT = {
  layer: null,
  top: ['ocbd', 'optic-white'],
  bottom: ['chinos', 'stone'],
  footwear: ['derby', 'black'],
} satisfies Parameters<EngineClient['check']>[0];

describe('the engine client', () => {
  it('resolves each request with its own reply', async () => {
    const client = createClient(fakeWorker());
    const results = await client.results(find);
    expect(results.picks).toHaveLength(6);
    const page = await client.page(results.listId, { from: 20 });
    expect(page.rows[0]?.rank).toBe(20);
    const check = await client.check(
      results.picks[0]?.ids ?? {
        layer: null,
        top: ['ocbd', 'optic-white'],
        bottom: ['chinos', 'stone'],
        footwear: ['derby', 'black'],
      },
      find.ctx,
    );
    expect(check.verdict.contrast).toBeDefined();
  });

  it('supersedes older results when newer ones are asked for', async () => {
    const client = createClient(fakeWorker());
    const first = client.results(find);
    const second = client.results({ ...find, ctx: { occasion: 'casual' } });
    await expect(first).rejects.toBeInstanceOf(Superseded);
    expect((await second).size).toBeGreaterThan(0);
  });

  it('rejects with the engine’s message on an error', async () => {
    const client = createClient(fakeWorker());
    await expect(
      client.results({ path: 'find', chosen: {}, ctx: { occasion: 'casual' } }),
    ).rejects.toThrow(/at least one piece/);
  });

  it('treats a page of a list replaced in the meantime as superseded, not as a failure', async () => {
    const client = createClient(fakeWorker());
    const { listId } = await client.results(find);
    const newer = client.results({ ...find, ctx: { occasion: 'casual' } });
    const stale = client.page(listId, { from: 20 });
    await newer;
    await expect(stale).rejects.toBeInstanceOf(Superseded);
  });

  it('fails every waiting request when the worker fails, and every later one at once', async () => {
    const worker = fakeWorker();
    const client = createClient(worker);
    const waiting = client.results(find);
    worker.onerror?.(new Event('error'));
    await expect(waiting).rejects.toThrow(/engine stopped/);
    expect(client.stopped).toBe(true);
    expect(worker.terminated).toBe(true);
    const posted = worker.posted;
    await expect(client.check(OUTFIT, find.ctx)).rejects.toThrow(/engine stopped/);
    expect(worker.posted).toBe(posted);
  });

  it('refuses requests after close instead of leaving them waiting', async () => {
    const worker = fakeWorker();
    const client = createClient(worker);
    client.close();
    await expect(client.check(OUTFIT, find.ctx)).rejects.toThrow(/closed/);
    expect(worker.posted).toBe(0);
  });

  it('stops the worker on close', () => {
    const worker = fakeWorker();
    createClient(worker).close();
    expect(worker.terminated).toBe(true);
  });
});
