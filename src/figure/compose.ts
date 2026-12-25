/**
 * The photo figure's compositor: garments recoloured in linear light and layered, on nothing.
 *
 * A pixel's colour is the piece's colour, in linear light, times the cloth's response to the photo's
 * light there (toneResponse), plus the light a dark piece throws back off its surface: the lit cloth
 * shows the chosen colour and every fold keeps its shading. The layers go down in the order a body wears them; each is blended by its mask.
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
import { jacketHem, showsBelow, type FigurePlan } from './plan';

/** Linear-light sRGB, 0 to 1. */
export type LinearRgb = readonly [r: number, g: number, b: number];

/** A piece's colour as the figure paints it: gamut-mapped to sRGB (as everywhere in the app), in linear light. */
export const pieceLinear = (color: Oklch): LinearRgb =>
  clampRgb(oklabToLinearSrgb(oklchToOklab(toSrgbGamut(color))));

export interface FigureColors {
  layer: LinearRgb | null;
  top: LinearRgb;
  bottom: LinearRgb;
  footwear: LinearRgb;
}

/** A sole keeps its own colour whatever the upper's: a sneaker's off-white, and a desert boot's tan crepe rubber. */
const SOLE: LinearRgb = srgbToLinear([238 / 255, 234 / 255, 224 / 255]);
const CREPE: LinearRgb = srgbToLinear([205 / 255, 183 / 255, 150 / 255]);
const CREPE_SOLED: ReadonlySet<string> = new Set(['chukka']);
/** The inside of a jacket and the back of a waistband sit in shade. */
const INSIDE_SHADE = 0.8;
const HOLLOW_SHADE = 0.75;
/** Shoes that shine; suede, canvas and running shoes are as matt as cloth. */
const LEATHER: ReadonlySet<string> = new Set([
  'oxford',
  'derby',
  'penny-loafer',
  'chelsea-boot',
  'leather-sneaker',
]);
/** A jacket's shadow on what it's worn over: without it a suit's jacket and trousers run together. */
const JACKET_SHADOW = { amount: 0.6, drop: 10, softness: 16 } as const;
/** An untucked hem's shadow on the trousers. */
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

/** The brightest the figure gets, in linear light: white cloth stays a shade under a white page. */
const CEILING = 0.93;
/** How far above its own colour a lit fold of dark cloth may go. */
const SHEEN = 0.5;
/**
 * The photos' light is stronger than the app wants: below 1, shadows and lit cloth come closer. Dark
 * cloth needs more, as the same folds make a smaller difference on it.
 */
const CONTRAST = { pale: 0.82, dark: 1.15 } as const;

/**
 * Dark things are seen by the light their surface throws back, whatever their dye: without it a black
 * shoe is a silhouette (D70). `amount` is that light on the lit parts, `from` the tone it starts at.
 */
const GLOSS = {
  cloth: { amount: 0.024, from: 0.3, power: 1.5 },
  leather: { amount: 0.05, from: 0.3, power: 3 },
} as const;
export type Surface = keyof typeof GLOSS;
/** Lightness (OKLab) from which a piece is dark enough to need it, and where it needs it in full. */
const DARK = { from: 0.5, full: 0.22 } as const;

/** 0 for a piece that is light enough as it is, 1 for black. */
export function darkness([r, g, b]: LinearRgb): number {
  const lightness = Math.cbrt(0.2126 * r + 0.7152 * g + 0.0722 * b);
  return Math.min(1, Math.max(0, (DARK.from - lightness) / (DARK.from - DARK.full)));
}

/** How much brighter than its own colour a piece may get before it reaches the ceiling. */
const headroom = ([r, g, b]: LinearRgb): number =>
  Math.min(SHEEN, Math.max(0.02, CEILING / Math.max(r, g, b, 1e-3) - 1));

/**
 * White and cream are nearly at the ceiling already, so on their lit side a lapel or a seam had no
 * light left to be drawn with (D89). Their lit cloth sits a touch under its colour instead, and the
 * photo's brighter tones share the room above it evenly.
 */
const PALE = { lit: 0.93, top: 1.02, brightest: 1.28 } as const;

/** 0 for a piece with all the room its highlights need, 1 for white. */
export const paleness = (color: LinearRgb): number => 1 - headroom(color) / SHEEN;

/**
 * The cloth's response to light. `lit` is the photo's tone on the garment's lit cloth, where the
 * chosen colour shows exactly (a touch under it when it is pale); folds fall away from it and highlights roll off towards a ceiling
 * instead of clipping, so a cream jacket is cream in the light, not white.
 */
export function toneResponse(color: LinearRgb, lit: number, surface: Surface = 'cloth'): Light {
  const dark = darkness(color);
  const pale = paleness(color);
  const room = headroom(color);
  const top = Math.min(PALE.top, 1 + room);
  const contrast = CONTRAST.pale + (CONTRAST.dark - CONTRAST.pale) * dark;
  const { amount, from, power } = GLOSS[surface];
  const gloss = amount * dark;
  return {
    shade: (tone) => {
      const t = Math.pow(tone / lit, contrast);
      const full = t <= 1 ? t : 1 + room * (1 - Math.exp((1 - t) / room));
      if (pale === 0) return full;
      const above = Math.min(1, (tone / lit - 1) / (PALE.brightest - 1));
      const eased = t <= 1 ? t * PALE.lit : PALE.lit + (top - PALE.lit) * above;
      return full + (eased - full) * pale;
    },
    gloss: gloss > 0 ? (tone) => gloss * Math.max(0, tone / lit - from) ** power : null,
  };
}

/** What a piece does with the photo's light. */
export interface Light {
  /** Times the piece's own colour. */
  shade: (tone: number) => number;
  /** Added on top, in linear light; null for a piece light enough without. */
  gloss: ((tone: number) => number) | null;
}

/** The photo's light as it is: what the reference compositor paints (golden.test.ts). */
export const photoResponse = (): Light => ({ shade: (tone) => tone, gloss: null });

/** Display sRGB 0–255 times its opacity, four to a pixel: nothing is drawn yet where opacity is 0. */
type Canvas = Float32Array;

/** Recolour one region of a garment and blend it in: alpha × (optional clip). */
function paint(
  cv: Canvas,
  tone: Float32Array,
  alpha: Float32Array,
  color: LinearRgb,
  { shade: response, gloss }: Light,
  shade = 1,
  clip?: (i: number) => number,
): void {
  const [r, g, b] = color;
  for (let i = 0; i < alpha.length; i++) {
    let a = alpha[i] ?? 0;
    if (a <= 0) continue;
    if (clip) a *= clip(i);
    if (a <= 0) continue;
    const t = response(tone[i] ?? 0) * shade;
    const s = gloss ? gloss(tone[i] ?? 0) * shade : 0;
    const p = i * 4;
    cv[p] = (cv[p] ?? 0) * (1 - a) + encodeSrgb(r * t + s) * a;
    cv[p + 1] = (cv[p + 1] ?? 0) * (1 - a) + encodeSrgb(g * t + s) * a;
    cv[p + 2] = (cv[p + 2] ?? 0) * (1 - a) + encodeSrgb(b * t + s) * a;
    cv[p + 3] = (cv[p + 3] ?? 0) * (1 - a) + a;
  }
}

/** Darken what is drawn by amount × weight at each pixel. */
function darken(cv: Canvas, weight: Float32Array, amount: number): void {
  for (let i = 0; i < weight.length; i++) {
    const w = weight[i] ?? 0;
    if (w <= 0) continue;
    const k = 1 - amount * w;
    const p = i * 4;
    cv[p] = (cv[p] ?? 0) * k;
    cv[p + 1] = (cv[p + 1] ?? 0) * k;
    cv[p + 2] = (cv[p + 2] ?? 0) * k;
  }
}

/** The floor's shadow, drawn from the shoes' own outline: close and dark under the soles, then wide and faint. */
const CONTACT = { amount: 0.5, squash: 0.16, drop: 2, across: 4, down: 1.6 };
const AMBIENT = { amount: 0.3, squash: 0.3, drop: 3, across: 15, down: 4.5 };
/** Only the shoes' last rows reach the floor. */
const FLOOR_ROWS = 150;

/** How dark the floor is at each pixel (0 to 1), for the pair of shoes standing on it. */
export function floorShadow(shoe: GarmentPlanes): Float32Array {
  const first = FIGURE_H - FLOOR_ROWS;
  const outline = (x: number, y: number): number => {
    if (y < 0 || y >= FIGURE_H) return 0;
    const i = y * FIGURE_W + x;
    return Math.min(1, (shoe.alphaMain[i] ?? 0) + (shoe.alphaSub[i] ?? 0));
  };
  // Where each column of the shoe meets the floor: the heels stand further back than the toes.
  const foot = Array.from({ length: FIGURE_W }, (_, x) => {
    let y = FIGURE_H - 1;
    while (y >= first && outline(x, y) < 0.5) y--;
    return y < first ? -1 : y;
  });
  const shadow = new Float32Array(FIGURE_W * FIGURE_H);
  for (const { amount, squash, drop, across, down } of [CONTACT, AMBIENT]) {
    const flat = new Float32Array(FIGURE_W * FLOOR_ROWS);
    for (let x = 0; x < FIGURE_W; x++) {
      const base = foot[x] ?? -1;
      if (base < 0) continue;
      for (let row = 0; row < FLOOR_ROWS; row++) {
        // The outline laid down on the floor: its height shrinks towards the line it stands on.
        const above = base + drop - (first + row);
        if (above < 0) continue;
        flat[row * FIGURE_W + x] = outline(x, Math.round(base - above / squash));
      }
    }
    const soft = gaussianBlur(flat, FIGURE_W, across, down);
    for (let i = 0; i < soft.length; i++) {
      const p = first * FIGURE_W + i;
      shadow[p] = 1 - (1 - (shadow[p] ?? 0)) * (1 - amount * (soft[i] ?? 0));
    }
  }
  return shadow;
}

/** Where a top may show with a jacket: inside its outline, above it at the neck, and below a short one. */
function topKeep(layer: GarmentPlanes, top: GarmentPlanes, short: boolean): Float32Array {
  const keep = Float32Array.from(layer.extra);
  if (!short) return keep;
  const show = showsBelow(top.entry, layer.entry);
  const low = jacketHem(layer.entry);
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
 * Compose the figure. `garments` holds the plan's assets, decoded. Returns RGBA bytes, width × height,
 * transparent where nothing is drawn, so the page's own colour shows behind it.
 */
export function composeFigure(
  plan: FigurePlan,
  garments: ReadonlyMap<string, GarmentPlanes>,
  colors: FigureColors,
  response: (color: LinearRgb, lit: number, surface?: Surface) => Light = toneResponse,
  shadows = true,
): Uint8ClampedArray {
  const get = (id: string): GarmentPlanes => {
    const g = garments.get(id);
    if (!g) throw new Error(`Figure asset "${id}" is not loaded.`);
    return g;
  };
  const n = FIGURE_W * FIGURE_H;
  const cv: Canvas = new Float32Array(n * 4);
  const lightOn = (g: GarmentPlanes, color: LinearRgb) =>
    response(color, g.lit, LEATHER.has(g.id) ? 'leather' : 'cloth');

  // Shoes stand on the floor: their shadow, then the sole if it has a colour of its own, then the shoe.
  const shoe = get(plan.footwear);
  floorShadow(shoe).forEach((w, i) => (cv[i * 4 + 3] = w));
  if (shoe.entry.sole) {
    // It runs on a little way under the upper, so the backdrop never shows along the join.
    const sole = CREPE_SOLED.has(shoe.id) ? CREPE : SOLE;
    paint(cv, shoe.toneSub, shoe.alphaSub, sole, response(sole, 1));
  }
  paint(cv, shoe.toneMain, shoe.alphaMain, colors.footwear, lightOn(shoe, colors.footwear));

  // A jacket's inside goes behind everything else it holds.
  const layer = plan.layer ? get(plan.layer) : null;
  const layerColor = colors.layer;
  if (layer && !layerColor) throw new Error('A jacket needs its colour.');
  if (layer && layerColor) {
    // It runs on under the front of the jacket, so nothing shows between the two along the collar's fold.
    const inside = layer.alphaSub.map((a, i) => (a > 0 ? Math.max(a, layer.alphaMain[i] ?? 0) : 0));
    paint(cv, layer.toneSub, inside, layerColor, response(layerColor, 1), INSIDE_SHADE);
  }

  const top = get(plan.top);
  const bottom = get(plan.bottom);
  const keep = layer ? topKeep(layer, top, plan.shortLayer) : null;
  const topClip = keep ? (i: number) => keep[i] ?? 0 : undefined;

  if (plan.tucked) {
    // The back of the waistband first, then the shirt, then the trousers' front over the shirt's tail.
    const hollow = bottom.entry.hollow;
    if (hollow)
      paint(
        cv,
        bottom.toneSub,
        bottom.alphaSub,
        colors.bottom,
        response(colors.bottom, 1),
        HOLLOW_SHADE,
      );
    paint(cv, top.toneMain, top.alphaMain, colors.top, lightOn(top, colors.top), 1, topClip);
    paint(
      cv,
      bottom.toneMain,
      bottom.alphaMain,
      colors.bottom,
      lightOn(bottom, colors.bottom),
      1,
      hollow ? (i) => 1 - (bottom.alphaSub[i] ?? 0) : undefined,
    );
  } else {
    // Trousers first; the untucked hem casts a soft shadow on them; then the top over the waist.
    paint(cv, bottom.toneMain, bottom.alphaMain, colors.bottom, lightOn(bottom, colors.bottom));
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
    paint(cv, top.toneMain, top.alphaMain, colors.top, lightOn(top, colors.top), 1, topClip);
  }

  // The jacket's outside last, sharing one edge with its inside, over the shadow it casts.
  if (layer && layerColor) {
    // The outside alone: the back of the jacket, collar and all, hangs behind the clothes.
    const outside = layer.alphaMain.map((a, i) => Math.max(0, a - (layer.alphaSub[i] ?? 0)));
    if (shadows) {
      const cast = gaussianBlur(
        shiftDown(outside, FIGURE_W, appPx(JACKET_SHADOW.drop)),
        FIGURE_W,
        appPx(JACKET_SHADOW.softness),
      );
      // On the clothes only: past them is the backdrop, which is too far behind to take it.
      for (let i = 0; i < n; i++) {
        const worn = Math.max(bottom.alphaMain[i] ?? 0, (top.alphaMain[i] ?? 0) * (keep?.[i] ?? 1));
        cast[i] = (cast[i] ?? 0) * worn * (1 - (outside[i] ?? 0));
      }
      darken(cv, cast, JACKET_SHADOW.amount);
    }
    paint(cv, layer.toneMain, outside, layerColor, lightOn(layer, layerColor));
  }

  const out = new Uint8ClampedArray(n * 4);
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    const a = cv[p + 3] ?? 0;
    if (a <= 0) continue;
    out[p] = (cv[p] ?? 0) / a;
    out[p + 1] = (cv[p + 1] ?? 0) / a;
    out[p + 2] = (cv[p + 2] ?? 0) / a;
    out[p + 3] = a * 255;
  }
  return out;
}
