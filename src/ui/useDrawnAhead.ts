import { useEffect } from 'react';
import type { ResolvedOutfit } from '../engine/resolve.ts';
import type { FigureAsk } from '../figure/service.ts';
import { figureClient, RETRIES } from './figures.ts';
import { figureAsk } from './OutfitView/figure.ts';

/** The visitor has asked the browser to use less data, so nothing is loaded on a guess. */
const savingData = (): boolean =>
  (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;

const ignore = () => undefined;

/**
 * Draws the outfits likely to be next, so they are ready when they're asked for. It starts once
 * `after`, the one on screen, is drawn, and the figure worker keeps them behind anything on screen.
 */
export function useDrawnAhead(
  outfits: readonly ResolvedOutfit[],
  after: ResolvedOutfit | null,
): void {
  const key = JSON.stringify(outfits.map(figureAsk));
  const first = after && JSON.stringify(figureAsk(after));
  useEffect(() => {
    const asks = JSON.parse(key) as FigureAsk[];
    if (asks.length === 0 || savingData()) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const drawAll = () => {
      if (!live) return;
      // One that can't be drawn now is asked for again when it's on screen.
      for (const ask of asks) figureClient().draw(ask, { later: true }).catch(ignore);
    };
    // The same picture the screen is waiting for, asked for again when it is (OutfitView).
    const wait = (one: FigureAsk, failures: number) => {
      figureClient()
        .draw(one)
        .then(drawAll, () => {
          const again = RETRIES[failures];
          if (!live || again === undefined) return;
          timer = setTimeout(() => {
            wait(one, failures + 1);
          }, again);
        });
    };
    if (first) wait(JSON.parse(first) as FigureAsk, 0);
    else drawAll();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [key, first]);
}
