import { describe, expect, it } from 'vitest';
import { createClient, Superseded, type WorkerLike } from './client';
import { createService, type Ask, type Message, type Reply } from './service';

/** A worker stand-in: the real service, answering asynchronously like postMessage does. */
function fakeWorker(): WorkerLike & { terminated: boolean } {
  const service = createService();
  const worker = {
    terminated: false,
    onmessage: null as ((e: { data: Reply }) => void) | null,
    postMessage(m: Message) {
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

  it('stops the worker on close', () => {
    const worker = fakeWorker();
    createClient(worker).close();
    expect(worker.terminated).toBe(true);
  });
});
