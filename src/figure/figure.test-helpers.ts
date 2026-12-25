/** Loading the baked figure assets from disk for the tests, and colour helpers. */
import { srgbToLinear } from '../color/convert';
import { decodeGarment, type GarmentPlanes } from './assets';
import type { LinearRgb } from './compose';
import type { FigurePlan } from './plan';
import { readWebp } from './webp.test-helpers';

export const PUBLIC_FIGURE = new URL('../../public/figure/', import.meta.url).pathname;

const cache = new Map<string, GarmentPlanes>();

export function loadGarment(id: string): GarmentPlanes {
  let g = cache.get(id);
  if (!g) {
    g = decodeGarment(
      id,
      readWebp(`${PUBLIC_FIGURE}${id}.tone.webp`).rgba,
      readWebp(`${PUBLIC_FIGURE}${id}.mask.webp`).rgba,
    );
    cache.set(id, g);
  }
  return g;
}

export function loadFromDisk(plan: FigurePlan): Map<string, GarmentPlanes> {
  const ids = [plan.layer, plan.top, plan.bottom, plan.footwear].filter(
    (x): x is string => x !== null,
  );
  return new Map(ids.map((id) => [id, loadGarment(id)]));
}

/** sRGB 0–255 to linear light. */
export const linear = ([r, g, b]: readonly [number, number, number]): LinearRgb =>
  srgbToLinear([r / 255, g / 255, b / 255]);
