/**
 * How an outfit is dressed on the photo figure: which photo each piece uses, whether the top is tucked,
 * and how much of the top shows under a short jacket. These are the rules the photo audit settled
 * (decisions D35–D37), kept apart from the compositing so each can be tested on its own.
 */
import { FIGURE_ASSETS, appPx, type AssetEntry } from './assets';

export interface FigureGarments {
  layer: string | null;
  top: string;
  bottom: string;
  footwear: string;
}

export interface FigurePlan {
  /** Asset ids: a suit becomes its jacket and its trousers; some tops have a variant. */
  layer: string | null;
  top: string;
  bottom: string;
  footwear: string;
  tucked: boolean;
  /** Short jackets (denim, bomber) let the top hang below them; the others hide it. */
  shortLayer: boolean;
}

/** Trousers a casual shirt is tucked into. */
const TAILORED_BOTTOMS: ReadonlySet<string> = new Set([
  'chinos',
  'wool-trousers',
  'suit-trousers',
  'linen-trousers',
]);
/** Jackets that reach the hip: the top stays hidden below their hem, and a casual shirt is tucked. */
const HIP_LENGTH: ReadonlySet<string> = new Set([
  'sport-coat',
  'unstructured-blazer',
  'suit-jacket',
  'chore-jacket',
  'overcoat',
]);
const SHORT_LAYERS: ReadonlySet<string> = new Set(['denim-jacket', 'bomber']);
/** Tops photographed longer than the hip-length jackets: a shorter cut is worn under them (not the overcoat). */
const SHORTER: Readonly<Record<string, string>> = {
  'crew-tee': 'crew-tee-shorter',
  polo: 'polo-shorter',
};

/** The formal shirt is always tucked; the casual shirt with tailored trousers or under a hip-length jacket. */
export function isTucked(top: string, bottom: string, layer: string | null): boolean {
  if (top === 'dress-shirt') return true;
  if (top === 'ocbd')
    return TAILORED_BOTTOMS.has(bottom) || (layer !== null && HIP_LENGTH.has(layer));
  return false;
}

/** From catalogue garment ids (a suit as the layer) to the photos the figure draws. */
export function figurePlan({ layer, top, bottom, footwear }: FigureGarments): FigurePlan {
  const suit = layer === 'suit';
  const layerAsset = suit ? 'suit-jacket' : layer;
  const bottomAsset = suit ? 'suit-trousers' : bottom;
  const tucked = isTucked(top, bottomAsset, layerAsset);
  let topAsset = top;
  if (top === 'ocbd' && !tucked) topAsset = 'ocbd-untucked';
  const shorter = SHORTER[top];
  if (shorter && layerAsset && HIP_LENGTH.has(layerAsset) && layerAsset !== 'overcoat')
    topAsset = shorter;
  return {
    layer: layerAsset,
    top: topAsset,
    bottom: bottomAsset,
    footwear,
    tucked,
    shortLayer: layerAsset !== null && SHORT_LAYERS.has(layerAsset),
  };
}

/** The photos a plan needs. */
export const figureAssetIds = ({ layer, top, bottom, footwear }: FigurePlan): string[] =>
  [layer, top, bottom, footwear].filter((id): id is string => id !== null);

/** The body's columns in the photos, out to the hips: below a short jacket the top shows here, never under the sleeves. */
const TORSO: readonly [number, number] = [556, 1108];
/** The columns no jacket's arm hangs over: past them, its lowest point can be the sleeve's instead of its hem. */
const CLEAR_OF_ARMS: readonly [number, number] = [582, 1082];
/** A top that would hang less than this below a short jacket's sides stays hidden there (photo pixels). */
const SLIVER = 20;

const photoColumn = (j: number): number => FIGURE_ASSETS.crop[0] + (j + 0.5) / FIGURE_ASSETS.scale;

/** Whether each app column is part of the torso. */
export const TORSO_COLUMNS: readonly boolean[] = Array.from(
  { length: FIGURE_ASSETS.width },
  (_, j) => {
    const x = photoColumn(j);
    return x >= TORSO[0] && x < TORSO[1];
  },
);

const median = (values: number[]): number => {
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length / 2;
  return s.length % 2 ? (s[Math.floor(mid)] ?? 0) : ((s[mid - 1] ?? 0) + (s[mid] ?? 0)) / 2;
};

/**
 * The row of a jacket's hem in each column. Beside the body it carries on level from the last column the
 * arms leave clear, so a top starts below the hem there too, never in the gap between arm and body.
 */
export function jacketHem(layer: AssetEntry): number[] {
  const low = layer.low ?? [];
  const clear = low.flatMap((_, j) => {
    const x = photoColumn(j);
    return x >= CLEAR_OF_ARMS[0] && x < CLEAR_OF_ARMS[1] ? [j] : [];
  });
  const first = clear[0] ?? 0;
  const last = clear.at(-1) ?? 0;
  return low.map((row, j) => {
    if (!TORSO_COLUMNS[j] || (j >= first && j <= last)) return row;
    return Math.max(row, low[j < first ? first : last] ?? -1);
  });
}

/**
 * Under a short jacket, the columns where the top shows below the jacket's lower edge. Always in the
 * front opening, down to the top's own hem. At the sides only if the top hangs clearly below the
 * jacket there: a knit that ends at the bomber's band would otherwise peek out as a stray line.
 */
export function showsBelow(top: AssetEntry, layer: AssetEntry): boolean[] {
  const { hem, low, opening } = {
    hem: top.hem ?? [],
    low: jacketHem(layer),
    opening: layer.opening ?? [],
  };
  const overhang: number[] = [];
  TORSO_COLUMNS.forEach((torso, j) => {
    const h = hem[j] ?? -1;
    if (torso && !opening[j] && h > 0) overhang.push(h - (low[j] ?? 0));
  });
  const sides = overhang.length === 0 || median(overhang) >= appPx(SLIVER);
  return TORSO_COLUMNS.map((torso, j) => torso && (Boolean(opening[j]) || sides));
}
