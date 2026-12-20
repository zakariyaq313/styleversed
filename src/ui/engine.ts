import { startEngine, type EngineClient } from '../engine/client.ts';
import type { Ask } from '../engine/service.ts';

/** A small ranking (three pieces chosen) that loads the worker and warms its code paths. */
export const WARM_UP: Ask = {
  path: 'find',
  chosen: {
    top: { garmentId: 'ocbd', colorId: 'optic-white' },
    bottom: { garmentId: 'chinos', colorId: 'navy' },
    footwear: { garmentId: 'penny-loafer', colorId: 'chocolate' },
  },
  ctx: { occasion: 'smart-casual' },
};

let engine: EngineClient | null = null;

/**
 * The page's one engine worker, started on first use (CLAUDE.md §7.12): the app asks for it by
 * step 2 so the first real ranking isn't a cold one. The warm-up's own result is not needed; a
 * real request that arrives first simply supersedes it.
 */
export function engineClient(): EngineClient {
  if (!engine) {
    engine = startEngine();
    engine.results(WARM_UP).catch(() => undefined);
  }
  return engine;
}

/** Lets go of an engine that crashed or never loaded, so the next use starts a new one. */
export function dropStoppedEngine(): void {
  if (engine?.stopped) engine = null;
}
