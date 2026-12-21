/**
 * The page's side of the figure worker: each figure is a promise of its picture. The most recent
 * pictures are kept (each is about 1 MB), so an outfit that comes back on screen, a card put on the
 * stage or a swap undone, isn't composed again.
 */
import { figureKey, type FigureAsk } from './service';

export interface FigureMessage {
  id: number;
  /** The app's base path, where `figure/` is served from. */
  base: string;
  ask: FigureAsk;
}

export type FigureReply = { id: number; bitmap: ImageBitmap } | { id: number; error: string };

/** The part of a Worker the client uses (a stand-in in tests). */
export interface FigureWorkerLike {
  postMessage(message: FigureMessage, transfer?: Transferable[]): void;
  onmessage: ((event: { data: FigureReply }) => void) | null;
  onerror: ((event: unknown) => void) | null;
  terminate(): void;
}

export interface FigureClient {
  draw(ask: FigureAsk): Promise<ImageBitmap>;
}

/** Enough for the stage, the six in the rail and the ones looked at before. */
const KEEP = 32;

export function createFigureClient(
  start: () => FigureWorkerLike,
  base: string,
  keep = KEEP,
): FigureClient {
  let nextId = 1;
  const pending = new Map<number, { resolve(b: ImageBitmap): void; reject(e: Error): void }>();
  /** Recent pictures by key, oldest first (a Map keeps insertion order). */
  const recent = new Map<string, Promise<ImageBitmap>>();

  let running: FigureWorkerLike | null = null;
  /** The worker, started on first use and again after one that failed or never loaded. */
  const worker = (): FigureWorkerLike => {
    if (running) return running;
    const started = start();
    started.onmessage = ({ data }) => {
      const waiting = pending.get(data.id);
      if (!waiting) return;
      pending.delete(data.id);
      if ('bitmap' in data) waiting.resolve(data.bitmap);
      else waiting.reject(new Error(data.error));
    };
    started.onerror = () => {
      started.terminate();
      running = null;
      for (const waiting of pending.values())
        waiting.reject(new Error('The figure worker failed.'));
      pending.clear();
      recent.clear();
    };
    running = started;
    return started;
  };

  return {
    draw(ask) {
      const key = figureKey(ask);
      const kept = recent.get(key);
      if (kept) {
        recent.delete(key);
        recent.set(key, kept);
        return kept;
      }
      const id = nextId++;
      const picture = new Promise<ImageBitmap>((resolve, reject) => {
        pending.set(id, { resolve, reject });
      });
      recent.set(key, picture);
      picture.catch(() => {
        if (recent.get(key) === picture) recent.delete(key);
      });
      while (recent.size > keep) {
        const oldest = recent.keys().next().value;
        if (oldest === undefined) break;
        recent.delete(oldest);
      }
      worker().postMessage({ id, base, ask });
      return picture;
    },
  };
}

export const startFigures = (base: string): FigureClient =>
  createFigureClient(
    () =>
      new Worker(new URL('./worker.ts', import.meta.url), {
        type: 'module',
      }) as unknown as FigureWorkerLike,
    base,
  );
