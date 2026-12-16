/**
 * The figure worker's engine: one outfit in, its picture out (RGBA, 332 × 880). The garment photos
 * are loaded once each and kept; how they are loaded is passed in, so the tests read them from disk
 * and the worker fetches them. Pure apart from that loader, and React-free.
 */
import { oklchToSrgb, type Oklch } from '../color/convert';
import { toSrgbGamut } from '../color/gamut';
import type { GarmentPlanes } from './assets';
import { composeFigure, pieceLinear, type Srgb255 } from './compose';
import { figurePlan, type FigureGarments } from './plan';

/** One figure to draw: catalogue garment ids (a suit as the layer) and the colour each piece shows. */
export interface FigureAsk {
  garments: FigureGarments;
  colors: { layer: Oklch | null; top: Oklch; bottom: Oklch; footwear: Oklch };
  /** The figure panel the outfit stands on. */
  panel: Oklch;
}

export type LoadGarment = (id: string) => Promise<GarmentPlanes>;

/** The panel colour as the compositor paints it: gamut-mapped display sRGB, 0 to 255. */
export function panelSrgb(panel: Oklch): Srgb255 {
  const [r, g, b] = oklchToSrgb(toSrgbGamut(panel));
  return [r * 255, g * 255, b * 255];
}

/** A stable key for an ask: the same outfit, colours and panel always draw the same picture. */
export const figureKey = (ask: FigureAsk): string => JSON.stringify(ask);

export function createFigureService(load: LoadGarment): {
  draw(ask: FigureAsk): Promise<Uint8ClampedArray>;
} {
  const loaded = new Map<string, Promise<GarmentPlanes>>();
  const garment = (id: string): Promise<GarmentPlanes> => {
    let planes = loaded.get(id);
    if (!planes) {
      planes = load(id);
      loaded.set(id, planes);
      // A failed load is forgotten, so the next figure that needs it tries again.
      planes.catch(() => loaded.delete(id));
    }
    return planes;
  };

  return {
    async draw(ask) {
      const plan = figurePlan(ask.garments);
      const ids = [plan.layer, plan.top, plan.bottom, plan.footwear].filter(
        (id): id is string => id !== null,
      );
      const planes = await Promise.all(ids.map(garment));
      const { layer, top, bottom, footwear } = ask.colors;
      return composeFigure(
        plan,
        new Map(planes.map((p) => [p.id, p])),
        {
          layer: layer ? pieceLinear(layer) : null,
          top: pieceLinear(top),
          bottom: pieceLinear(bottom),
          footwear: pieceLinear(footwear),
        },
        panelSrgb(ask.panel),
      );
    },
  };
}
