import { describe, expect, it } from 'vitest';
import {
  createFigureClient,
  type FigureMessage,
  type FigureReply,
  type FigureWorkerLike,
} from './client';
import type { FigureAsk } from './service';

const ask = (top: number): FigureAsk => ({
  garments: { layer: null, top: 'ocbd', bottom: 'chinos', footwear: 'derby' },
  colors: { layer: null, top: [top, 0, 0], bottom: [0.5, 0, 0], footwear: [0.3, 0, 0] },
});

/** A worker that answers each message with a stand-in bitmap, or an error for a top of L 0. */
function fakeWorker() {
  const sent: FigureMessage[] = [];
  const worker: FigureWorkerLike = {
    onmessage: null,
    onerror: null,
    postMessage(m) {
      sent.push(m);
      queueMicrotask(() => {
        const reply: FigureReply =
          m.ask.colors.top[0] === 0
            ? { id: m.id, error: 'No photo' }
            : { id: m.id, bitmap: { top: m.ask.colors.top[0] } as unknown as ImageBitmap };
        worker.onmessage?.({ data: reply });
      });
    },
    terminate: () => undefined,
  };
  return { worker, sent };
}

describe('the figure client', () => {
  it('sends the app base with each ask and resolves with the bitmap', async () => {
    const { worker, sent } = fakeWorker();
    const client = createFigureClient(() => worker, 'https://example.com/');
    await expect(client.draw(ask(0.9))).resolves.toEqual({ top: 0.9 });
    expect(sent[0]?.base).toBe('https://example.com/');
  });

  it('draws an outfit once while it stays among the recent ones', async () => {
    const { worker, sent } = fakeWorker();
    const client = createFigureClient(() => worker, '/', 2);
    await Promise.all([client.draw(ask(0.9)), client.draw(ask(0.9))]);
    await client.draw(ask(0.8));
    await client.draw(ask(0.9));
    expect(sent).toHaveLength(2);
    await client.draw(ask(0.7)); // pushes out the least recently used, 0.8
    await client.draw(ask(0.8));
    expect(sent).toHaveLength(4);
  });

  it('rejects when the worker cannot draw, and asks again next time', async () => {
    const { worker, sent } = fakeWorker();
    const client = createFigureClient(() => worker, '/');
    await expect(client.draw(ask(0))).rejects.toThrow('No photo');
    await expect(client.draw(ask(0))).rejects.toThrow('No photo');
    expect(sent).toHaveLength(2);
  });

  it('rejects everything in flight when the worker fails', async () => {
    const worker: FigureWorkerLike = {
      onmessage: null,
      onerror: null,
      postMessage() {
        queueMicrotask(() => worker.onerror?.(new Event('error')));
      },
      terminate: () => undefined,
    };
    const client = createFigureClient(() => worker, '/');
    await expect(client.draw(ask(0.9))).rejects.toThrow(/figure/i);
  });

  it('starts another worker after one fails, so trying again can work', async () => {
    let stopped = 0;
    const broken: FigureWorkerLike = {
      onmessage: null,
      onerror: null,
      postMessage() {
        queueMicrotask(() => broken.onerror?.(new Event('error')));
      },
      terminate: () => {
        stopped++;
      },
    };
    const workers = [broken, fakeWorker().worker];
    const client = createFigureClient(() => {
      const next = workers.shift();
      if (!next) throw new Error('No more workers');
      return next;
    }, '/');
    await expect(client.draw(ask(0.9))).rejects.toThrow(/figure/i);
    expect(stopped).toBe(1);
    await expect(client.draw(ask(0.9))).resolves.toEqual({ top: 0.9 });
    await expect(client.draw(ask(0.8))).resolves.toEqual({ top: 0.8 });
  });

  it('says which figures can wait, and draws each of those once too', async () => {
    const { worker, sent } = fakeWorker();
    const client = createFigureClient(() => worker, '/');
    await client.draw(ask(0.9), { later: true });
    await client.draw(ask(0.9), { later: true });
    await client.draw(ask(0.9));
    await client.draw(ask(0.8));
    expect(sent.map((m) => m.later)).toEqual([true, false]);
  });

  it('asks again at once when a figure that could wait is wanted now', async () => {
    const { worker, sent } = fakeWorker();
    const client = createFigureClient(() => worker, '/');
    const waiting = client.draw(ask(0.9), { later: true });
    const now = client.draw(ask(0.9));
    const again = client.draw(ask(0.9), { later: true });
    await expect(Promise.all([waiting, now, again])).resolves.toHaveLength(3);
    expect(sent.map((m) => m.later)).toEqual([true, false]);
  });
});
