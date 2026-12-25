import { startFigures, type FigureClient } from '../figure/client.ts';

/** When to ask again for photos that didn't load, in milliseconds after each failure. */
export const RETRIES: readonly number[] = [1500, 4000, 10_000];

let figures: FigureClient | null = null;

/**
 * The page's one figure worker, started when the first figure is drawn. The worker resolves URLs
 * against its own script, so it gets the app's base as an absolute URL (Storybook's base is relative).
 */
export function figureClient(): FigureClient {
  figures ??= startFigures(new URL(import.meta.env.BASE_URL, document.baseURI).href);
  return figures;
}
