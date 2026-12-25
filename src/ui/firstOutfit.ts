/**
 * The landing's first outfit is known before anything renders, so its photos and the figure worker
 * start as soon as this code has arrived, side by side, instead of one after the other once React has
 * drawn the page. Any sooner, they would hold up the app's own code. The worker finds the photos on
 * their way or in the browser's cache. Every other address shows other clothes.
 */
import { assetUrls } from '../figure/assets.ts';
import { figureAssetIds, figurePlan } from '../figure/plan.ts';
import { EXAMPLE_OUTFIT } from '../state/landing.ts';
import { figureClient } from './figures.ts';
import { figureAsk } from './OutfitView/figure.ts';

if (!window.location.search) {
  const ignore = () => undefined;
  const ask = figureAsk(EXAMPLE_OUTFIT);
  for (const id of figureAssetIds(figurePlan(ask.garments))) {
    const { tone, mask } = assetUrls(id, import.meta.env.BASE_URL);
    fetch(tone).catch(ignore);
    fetch(mask).catch(ignore);
  }
  // Kept by the client, so the landing's figure is this same picture.
  figureClient().draw(ask).catch(ignore);
}
