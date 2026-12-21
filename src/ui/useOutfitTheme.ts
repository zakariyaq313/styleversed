import { useEffect, useLayoutEffect, useState } from 'react';
import type { ResolvedOutfit } from '../engine/resolve.ts';
import { figureKey } from '../figure/service.ts';
import { applyTheme } from '../theme/applyTheme.ts';
import { themeFor, themeItems } from '../theme/deriveTheme.ts';
import { figureClient } from './figures.ts';
import { figureAsk } from './OutfitView/figure.ts';
import type { ColorMode } from './useColorMode.ts';

const keyOf = (outfit: ResolvedOutfit | null): string | null =>
  outfit && figureKey(figureAsk(outfit, {}));

/**
 * The outfit whose picture is ready: the one before, until the next one has been drawn. The first
 * outfit counts at once, since there is nothing to fade from.
 */
function useDrawn(outfit: ResolvedOutfit | null): ResolvedOutfit | null {
  const [drawn, setDrawn] = useState(outfit);
  const waiting = outfit !== null && drawn !== null && keyOf(outfit) !== keyOf(drawn);
  if (!waiting && keyOf(outfit) !== keyOf(drawn)) setDrawn(outfit);
  useEffect(() => {
    if (!waiting) return;
    let live = true;
    const show = () => {
      if (live) setDrawn(outfit);
    };
    // The same picture the stage is waiting for. If it can't be drawn, the stand-in is up already.
    figureClient().draw(figureAsk(outfit, {})).then(show, show);
    return () => {
      live = false;
    };
  }, [outfit, waiting]);
  return drawn;
}

/**
 * The stage takes its colour from the outfit, or stays neutral without one. Written before the
 * browser paints, so a first outfit never flashes in another's colours. From one outfit to the next
 * the colour waits for the figure, and the two fade together (Stage.module.css, crossfade.ts).
 */
export function useOutfitTheme(outfit: ResolvedOutfit | null, mode: ColorMode): void {
  const drawn = useDrawn(outfit);
  useLayoutEffect(() => {
    if (!drawn) return;
    return applyTheme(document.documentElement, themeFor(themeItems(drawn))[mode]);
  }, [drawn, mode]);
}
