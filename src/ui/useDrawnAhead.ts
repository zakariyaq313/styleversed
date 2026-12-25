import { useEffect } from 'react';
import type { ResolvedOutfit } from '../engine/resolve.ts';
import type { FigureAsk } from '../figure/service.ts';
import { figureClient } from './figures.ts';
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
    const drawAll = () => {
      if (!live) return;
      // One that can't be drawn now is asked for again when it's on screen.
      for (const ask of asks) figureClient().draw(ask, { later: true }).catch(ignore);
    };
    if (first)
      figureClient()
        .draw(JSON.parse(first) as FigureAsk)
        .then(drawAll, ignore);
    else drawAll();
    return () => {
      live = false;
    };
  }, [key, first]);
}
