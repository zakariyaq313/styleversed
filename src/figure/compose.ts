/**
 * The photo figure's compositor: garments recoloured in linear light and layered on the figure panel.
 *
 * A pixel's colour is the piece's colour, in linear light, times the photo's tone there: tone 1 is the
 * garment's median brightness, so the cloth's middle shows exactly the chosen colour and every fold
 * keeps its shading. The layers go down in the order a body wears them; each is blended by its mask.
 * Pure and synchronous: the browser runs it on decoded planes, the tests on the same planes from disk.
 */
import {
  clampRgb,
  oklabToLinearSrgb,
  oklchToOklab,
  srgbToLinear,
  type Oklch,
} from '../color/convert';
import { toSrgbGamut } from '../color/gamut';
import { appPx, FIGURE_H, FIGURE_W, type GarmentPlanes } from './assets';
import { gaussianBlur, shiftDown } from './blur';
import { showsBelow, type FigurePlan } from './plan';

/** Linear-light sRGB, 0 to 1. */
export type LinearRgb = readonly [r: number, g: number, b: number];
/** Display sRGB, 0 to 255. */
export type Srgb255 = readonly [r: number, g: number, b: number];

/** A piece's colour as the figure paints it: gamut-mapped to sRGB (as everywhere in the app), in linear light. */
export const pieceLinear = (color: Oklch): LinearRgb =>
  clampRgb(oklabToLinearSrgb(oklchToOklab(toSrgbGamut(color))));

export interface FigureColors {
  layer: LinearRgb | null;
  top: LinearRgb;
  bottom: LinearRgb;
  footwear: LinearRgb;
}

/** A sneaker's sole keeps its own off-white whatever the upper's colour. */
const SOLE: LinearRgb = srgbToLinear([238 / 255, 234 / 255, 224 / 255]);
/** The inside of a jacket and the back of a waistband sit in shade. */
const INSIDE_SHADE = 0.8;
const HOLLOW_SHADE = 0.75;
/** The floor shadow under the shoes, and an untucked hem's shadow on the trousers. */
const FLOOR_SHADOW = 0.6;
const HEM_SHADOW = 0.4;
/** The hem shadow falls this far below the hem and is this soft (photo pixels). */
const HEM_DROP = 10;
const HEM_SOFTNESS = 9;
/** Below a short jacket, the top starts this far above the jacket's lower edge, so no gap shows (photo pixels). */
const OVERLAP = 6;

/** Linear light to display sRGB, through a fine table: the per-pixel power function is the hot path. */
const ENCODE_STEPS = 16384;
const ENCODE = Float32Array.from({ length: ENCODE_STEPS + 1 }, (_, i) => {
  const l = i / ENCODE_STEPS;
  return 255 * (l <= 0.0031308 ? 12.92 * l : 1.055 * Math.pow(l, 1 / 2.4) - 0.055);
});

export function encodeSrgb(linear: number): number {
  if (linear <= 0) return 0;
  if (linear >= 1) return 255;
  const x = linear * ENCODE_STEPS;
  const i = Math.floor(x);
  const a = ENCODE[i] ?? 0;
  return a + ((ENCODE[i + 1] ?? 255) - a) * (x - i);
}

type Canvas = Float32Array; // width × height × 3, display sRGB 0–255

/** Recolour one region of a garment and blend it in: alpha × (optional clip). */
function paint(
  cv: Canvas,
  tone: Float32Array,
  alpha: Float32Array,
  color: LinearRgb,
  shade = 1,
  clip?: (i: number) => number,
): void {
  const [r, g, b] = color;
  for (let i = 0; i < alpha.length; i++) {
    let a = alpha[i] ?? 0;
    if (a <= 0) continue;
    if (clip) a *= clip(i);
    if (a <= 0) continue;
    const t = (tone[i] ?? 0) * shade;
    const p = i * 3;
    cv[p] = (cv[p] ?? 0) * (1 - a) + encodeSrgb(r * t) * a;
    cv[p + 1] = (cv[p + 1] ?? 0) * (1 - a) + encodeSrgb(g * t) * a;
    cv[p + 2] = (cv[p + 2] ?? 0) * (1 - a) + encodeSrgb(b * t) * a;
  }
}

/** Darken the canvas by amount × weight at each pixel. */
function darken(cv: Canvas, weight: Float32Array, amount: number): void {
  for (let i = 0; i < weight.length; i++) {
    const w = weight[i] ?? 0;
    if (w <= 0) continue;
    const k = 1 - amount * w;
    const p = i * 3;
    cv[p] = (cv[p] ?? 0) * k;
    cv[p + 1] = (cv[p + 1] ?? 0) * k;
    cv[p + 2] = (cv[p + 2] ?? 0) * k;
  }
}

/** Where a top may show under a jacket: inside the jacket's outline, plus below a short jacket. */
function topKeep(layer: GarmentPlanes, top: GarmentPlanes, short: boolean): Float32Array {
  const keep = Float32Array.from(layer.extra);
  if (!short) return keep;
  const show = showsBelow(top.entry, layer.entry);
  const low = layer.entry.low ?? [];
  const overlap = appPx(OVERLAP);
  for (let x = 0; x < FIGURE_W; x++) {
    const edge = low[x] ?? -1;
    if (!show[x] || edge < 0) continue;
    const from = edge - overlap;
    for (let y = Math.max(0, Math.floor(from)); y < FIGURE_H; y++) {
      const i = y * FIGURE_W + x;
      const below = Math.min(1, Math.max(0, y + 0.5 - from));
      keep[i] = Math.max(keep[i] ?? 0, below);
    }
  }
  return keep;
}

/**
 * Compose the figure. `garments` holds the plan's assets, decoded; `panel` is the figure panel's colour.
 * Returns RGBA bytes, width × height, ready for a canvas.
 */
export function composeFigure(
  plan: FigurePlan,
  garments: ReadonlyMap<string, GarmentPlanes>,
  colors: FigureColors,
  panel: Srgb255,
): Uint8ClampedArray {
  const get = (id: string): GarmentPlanes => {
    const g = garments.get(id);
    if (!g) throw new Error(`Figure asset "${id}" is not loaded.`);
    return g;
  };
  const n = FIGURE_W * FIGURE_H;
  const cv: Canvas = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) cv.set(panel, i * 3);

  // Shoes stand on the floor: their shadow darkens the panel, then the shoe (and a sneaker's sole).
  const shoe = get(plan.footwear);
  darken(cv, shoe.extra, FLOOR_SHADOW);
  paint(cv, shoe.toneMain, shoe.alphaMain, colors.footwear);
  if (shoe.entry.sole) paint(cv, shoe.toneSub, shoe.alphaSub, SOLE);

  // A jacket's inside goes behind everything else it holds.
  const layer = plan.layer ? get(plan.layer) : null;
  const layerColor = colors.layer;
  if (layer && !layerColor) throw new Error('A jacket needs its colour.');
  if (layer && layerColor) paint(cv, layer.toneSub, layer.alphaSub, layerColor, INSIDE_SHADE);

  const top = get(plan.top);
  const bottom = get(plan.bottom);
  const keep = layer ? topKeep(layer, top, plan.shortLayer) : null;
  const topClip = keep ? (i: number) => keep[i] ?? 0 : undefined;

  if (plan.tucked) {
    // The back of the waistband first, then the shirt, then the trousers' front over the shirt's tail.
    const hollow = bottom.entry.hollow;
    if (hollow) paint(cv, bottom.toneSub, bottom.alphaSub, colors.bottom, HOLLOW_SHADE);
    paint(cv, top.toneMain, top.alphaMain, colors.top, 1, topClip);
    paint(
      cv,
      bottom.toneMain,
      bottom.alphaMain,
      colors.bottom,
      1,
      hollow ? (i) => 1 - (bottom.alphaSub[i] ?? 0) : undefined,
    );
  } else {
    // Trousers first; the untucked hem casts a soft shadow on them; then the top over the waist.
    paint(cv, bottom.toneMain, bottom.alphaMain, colors.bottom);
    const drawn = new Float32Array(n);
    for (let i = 0; i < n; i++) drawn[i] = (top.alphaMain[i] ?? 0) * (keep ? (keep[i] ?? 0) : 1);
    const cast = gaussianBlur(
      shiftDown(drawn, FIGURE_W, appPx(HEM_DROP)),
      FIGURE_W,
      appPx(HEM_SOFTNESS),
    );
    for (let i = 0; i < n; i++)
      cast[i] = (cast[i] ?? 0) * (bottom.alphaMain[i] ?? 0) * (1 - (drawn[i] ?? 0));
    darken(cv, cast, HEM_SHADOW);
    paint(cv, top.toneMain, top.alphaMain, colors.top, 1, topClip);
  }

  // The jacket's outside last, sharing one edge with its inside.
  if (layer && layerColor) {
    paint(cv, layer.toneMain, layer.alphaMain, layerColor, 1, (i) => 1 - (layer.alphaSub[i] ?? 0));
  }

  const out = new Uint8ClampedArray(n * 4);
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    out[p] = cv[i * 3] ?? 0;
    out[p + 1] = cv[i * 3 + 1] ?? 0;
    out[p + 2] = cv[i * 3 + 2] ?? 0;
    out[p + 3] = 255;
  }
  return out;
}
