/**
 * Stories only: the real engine service on the page's own thread, behind the same client the app
 * uses with its worker, plus a few library outfits that cover light, dark and saturated colour.
 */
import { createClient, type EngineClient, type WorkerLike } from '../../engine/client.ts';
import { resolve, type ResolvedOutfit } from '../../engine/resolve.ts';
import type { SlotRead } from '../../engine/rules.ts';
import { createService, type Ask, type Reply, type Shown } from '../../engine/service.ts';
import { INITIAL_ANSWERS, type Answers } from '../../state/answers.ts';
import { askOf } from '../../state/results.ts';

export function inlineEngine(): EngineClient {
  const service = createService();
  const worker: WorkerLike = {
    onmessage: null,
    onerror: null,
    postMessage(message) {
      // Answer on a later task, as a worker would.
      setTimeout(() => {
        worker.onmessage?.({ data: service.handle(message) });
      }, 0);
    },
    terminate: () => undefined,
  };
  return createClient(worker);
}

/** The engine's reply to a ranking, computed on the spot. */
export function resultsFor(ask: Ask): Extract<Reply, { kind: 'results' }> & { rows: Shown[] } {
  const service = createService();
  const reply = service.handle({ id: 1, kind: 'results', ask });
  if (reply.kind !== 'results') throw new Error(reply.kind);
  const page = service.handle({ id: 2, kind: 'page', listId: reply.listId, query: {} });
  if (page.kind !== 'page') throw new Error(page.kind);
  return { ...reply, rows: page.rows };
}

/** A slot's swap list for the best match of a ranking, computed on the spot. */
export function swapsFor(ask: Ask, slot: SlotRead, limit?: number) {
  const service = createService();
  const reply = service.handle({ id: 1, kind: 'results', ask });
  if (reply.kind !== 'results') throw new Error(reply.kind);
  const [best] = reply.picks;
  if (!best) throw new Error('The engine returned nothing.');
  const swaps = service.handle({
    id: 2,
    kind: 'swaps',
    listId: reply.listId,
    stage: best.ids,
    slot,
    ...(limit === undefined ? {} : { limit }),
  });
  if (swaps.kind !== 'swaps') throw new Error(swaps.kind);
  return { best, ...swaps };
}

export const findAnswers = (pieces: Answers['pieces'], event = 'dinner'): Answers => ({
  ...INITIAL_ANSWERS,
  step: 'results',
  path: 'find',
  event,
  pieces,
});

export const WHITE_OXFORD = findAnswers({
  top: { garmentId: 'ocbd', color: { kind: 'library', id: 'optic-white' } },
});

export const wholeAnswers = (event: string): Answers => ({
  ...INITIAL_ANSWERS,
  step: 'results',
  path: 'whole',
  event,
});

export function askFor(answers: Answers): Ask {
  const ask = askOf(answers);
  if (!ask) throw new Error('These answers ask nothing.');
  return ask;
}

/** Pale pieces: the figure's outlines matter most on a light panel. */
export const LIGHT: ResolvedOutfit = resolve({
  top: ['crew-tee', 'optic-white'],
  bottom: ['chinos', 'stone'],
  footwear: ['canvas-sneaker', 'optic-white'],
});

/** A navy suit: jacket and trousers in one colour, dark on a dark panel. */
export const DARK: ResolvedOutfit = resolve({
  layer: ['suit', 'navy'],
  top: ['dress-shirt', 'optic-white'],
  footwear: ['oxford', 'black'],
});

/** The most chromatic colours in the library together. */
export const SATURATED: ResolvedOutfit = resolve({
  layer: ['chore-jacket', 'forest'],
  top: ['polo', 'coral'],
  bottom: ['chinos', 'navy'],
  footwear: ['suede-loafer', 'tobacco'],
});

/** The design's first-load best match: navy blazer, white Oxford, mid grey, tobacco loafers. */
export const BLAZER: ResolvedOutfit = resolve({
  layer: ['unstructured-blazer', 'navy'],
  top: ['ocbd', 'optic-white'],
  bottom: ['wool-trousers', 'mid-grey'],
  footwear: ['penny-loafer', 'tobacco'],
});
