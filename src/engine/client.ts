/**
 * The page's side of the engine worker: each request is a promise of its reply. Newer results
 * supersede older ones still in flight (their promise rejects with `Superseded`), so a quick
 * change of answers never shows a stale list.
 */
import type { PageQuery } from './page';
import type { OutfitIds } from './resolve';
import type { EvalContext, SlotRead } from './rules';
import type { Ask, Message, Reply } from './service';

/** The part of a Worker the client uses (a stand-in in tests). */
export interface WorkerLike {
  postMessage(message: Message): void;
  onmessage: ((event: { data: Reply }) => void) | null;
  terminate(): void;
}

/** Results that a newer request replaced before they arrived. */
export class Superseded extends Error {
  constructor() {
    super('Superseded by a newer request.');
    this.name = 'Superseded';
  }
}

type ReplyOf<K extends Reply['kind']> = Extract<Reply, { kind: K }>;
type MessageBody = Message extends infer M ? (M extends Message ? Omit<M, 'id'> : never) : never;

export interface EngineClient {
  results(ask: Ask): Promise<ReplyOf<'results'>>;
  page(listId: number, query: PageQuery): Promise<ReplyOf<'page'>>;
  swaps(
    listId: number,
    stage: OutfitIds,
    slot: SlotRead,
    limit?: number,
  ): Promise<ReplyOf<'swaps'>>;
  check(outfit: OutfitIds, ctx: EvalContext): Promise<ReplyOf<'check'>>;
  close(): void;
}

export function createClient(worker: WorkerLike): EngineClient {
  let nextId = 1;
  const pending = new Map<number, { resolve(reply: Reply): void; reject(error: Error): void }>();
  let latestResults = 0;

  worker.onmessage = ({ data }) => {
    const waiting = pending.get(data.id);
    if (!waiting) return;
    pending.delete(data.id);
    if (data.kind === 'error') waiting.reject(new Error(data.message));
    else waiting.resolve(data);
  };

  function send<K extends Reply['kind']>(body: MessageBody): Promise<ReplyOf<K>> {
    const id = nextId++;
    if (body.kind === 'results') {
      pending.get(latestResults)?.reject(new Superseded());
      pending.delete(latestResults);
      latestResults = id;
    }
    return new Promise((resolve, reject) => {
      pending.set(id, {
        resolve: (r) => {
          resolve(r as ReplyOf<K>);
        },
        reject,
      });
      worker.postMessage({ ...body, id });
    });
  }

  return {
    results: (ask) => send<'results'>({ kind: 'results', ask }),
    page: (listId, query) => send<'page'>({ kind: 'page', listId, query }),
    swaps: (listId, stage, slot, limit) =>
      send<'swaps'>({
        kind: 'swaps',
        listId,
        stage,
        slot,
        ...(limit === undefined ? {} : { limit }),
      }),
    check: (outfit, ctx) => send<'check'>({ kind: 'check', outfit, ctx }),
    close() {
      worker.terminate();
      for (const waiting of pending.values()) waiting.reject(new Error('The engine was closed.'));
      pending.clear();
    },
  };
}

/** Starts the engine in a module worker (Vite bundles `worker.ts` from this URL). */
export const startEngine = (): EngineClient =>
  createClient(
    new Worker(new URL('./worker.ts', import.meta.url), {
      type: 'module',
    }) as unknown as WorkerLike,
  );
