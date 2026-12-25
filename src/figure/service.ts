/**
 * The figure worker's engine: one outfit in, its picture out (RGBA, 332 × 880, transparent around it). The garment photos
 * are loaded once each and kept; how they are loaded is passed in, so the tests read them from disk
 * and the worker fetches them. Pure apart from that loader, and React-free.
 */
import type { Oklch } from '../color/convert';
import type { GarmentPlanes } from './assets';
import { composeFigure, pieceLinear } from './compose';
import { figureAssetIds, figurePlan, type FigureGarments } from './plan';

/** One figure to draw: catalogue garment ids (a suit as the layer) and the colour each piece shows. */
export interface FigureAsk {
  garments: FigureGarments;
  colors: { layer: Oklch | null; top: Oklch; bottom: Oklch; footwear: Oklch };
}

export type LoadGarment = (id: string) => Promise<GarmentPlanes>;

/** A stable key for an ask: the same outfit and colours always draw the same picture. */
export const figureKey = (ask: FigureAsk): string => JSON.stringify(ask);

export interface FigureService {
  /**
   * `later`: nobody is looking at this one yet. It waits until every figure that is wanted now has its
   * photos, and then its turn: these go one at a time, so they never share the connection with a
   * figure on screen for longer than one outfit's photos take.
   */
  draw(ask: FigureAsk, later?: boolean): Promise<Uint8ClampedArray>;
}

export function createFigureService(load: LoadGarment): FigureService {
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

  const paint = async (ask: FigureAsk): Promise<Uint8ClampedArray> => {
    const plan = figurePlan(ask.garments);
    const planes = await Promise.all(figureAssetIds(plan).map(garment));
    const { layer, top, bottom, footwear } = ask.colors;
    return composeFigure(plan, new Map(planes.map((p) => [p.id, p])), {
      layer: layer ? pieceLinear(layer) : null,
      top: pieceLinear(top),
      bottom: pieceLinear(bottom),
      footwear: pieceLinear(footwear),
    });
  };

  /** Figures wanted now and not drawn yet. */
  let wanted = 0;
  const waiting: (() => Promise<unknown>)[] = [];
  let atWork = false;
  const next = () => {
    if (atWork || wanted > 0) return;
    const job = waiting.shift();
    if (!job) return;
    atWork = true;
    void job().finally(() => {
      atWork = false;
      // A turn of the event loop between them, so a figure asked for meanwhile goes first.
      setTimeout(next, 0);
    });
  };

  return {
    draw(ask, later = false) {
      if (later) {
        return new Promise((resolve, reject) => {
          waiting.push(() => paint(ask).then(resolve, reject));
          next();
        });
      }
      wanted++;
      return paint(ask).finally(() => {
        wanted--;
        setTimeout(next, 0);
      });
    },
  };
}
