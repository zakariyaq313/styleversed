/**
 * Stories only: the real engine service on the page's own thread, behind the same client the app
 * uses with its worker, plus a few library outfits that cover light, dark and saturated colour.
 */
import { createClient, type EngineClient, type WorkerLike } from '../engine/client.ts';
import { resolve, type ResolvedOutfit } from '../engine/resolve.ts';
import { createService } from '../engine/service.ts';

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

/** Pale pieces. */
export const LIGHT: ResolvedOutfit = resolve({
  top: ['crew-tee', 'optic-white'],
  bottom: ['chinos', 'stone'],
  footwear: ['canvas-sneaker', 'optic-white'],
});

/** A navy suit: jacket and trousers in one colour, the darkest thing we suggest. */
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
