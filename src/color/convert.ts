/**
 * Colour conversions: OKLCH ↔ OKLab ↔ linear sRGB ↔ sRGB (CLAUDE.md §8.1).
 *
 * The matrices are the ones CSS Color 4 and colorjs.io use: Björn Ottosson's OKLab
 * matrices recalculated for a consistent D65 white, going through XYZ. Using the same
 * path as the reference keeps the property tests exact to ~1e-12.
 */

/** OKLCH: lightness 0–1, chroma ≥ 0, hue in degrees [0, 360). */
export type Oklch = readonly [l: number, c: number, h: number];
/** OKLab: lightness 0–1, a and b roughly ±0.4. */
export type Oklab = readonly [l: number, a: number, b: number];
/** sRGB or linear sRGB, nominally 0–1 per channel; out-of-gamut values fall outside. */
export type Rgb = readonly [r: number, g: number, b: number];

type Matrix3 = readonly [Rgb, Rgb, Rgb];

const multiply = (m: Matrix3, [x, y, z]: Rgb): Rgb => [
  m[0][0] * x + m[0][1] * y + m[0][2] * z,
  m[1][0] * x + m[1][1] * y + m[1][2] * z,
  m[2][0] * x + m[2][1] * y + m[2][2] * z,
];

const LINEAR_SRGB_TO_XYZ: Matrix3 = [
  [0.41239079926595934, 0.357584339383878, 0.1804807884018343],
  [0.21263900587151027, 0.715168678767756, 0.07219231536073371],
  [0.01933081871559182, 0.11919477979462598, 0.9505321522496607],
];
const XYZ_TO_LINEAR_SRGB: Matrix3 = [
  [3.2409699419045226, -1.537383177570094, -0.4986107602930034],
  [-0.9692436362808796, 1.8759675015077202, 0.04155505740717559],
  [0.05563007969699366, -0.20397695888897652, 1.0569715142428786],
];
const XYZ_TO_LMS: Matrix3 = [
  [0.819022437996703, 0.3619062600528904, -0.1288737815209879],
  [0.0329836539323885, 0.9292868615863434, 0.0361446663506424],
  [0.0481771893596242, 0.2642395317527308, 0.6335478284694309],
];
const LMS_TO_XYZ: Matrix3 = [
  [1.2268798758459243, -0.5578149944602171, 0.2813910456659647],
  [-0.0405757452148008, 1.112286803280317, -0.0717110580655164],
  [-0.0763729366746601, -0.4214933324022432, 1.5869240198367816],
];
const LMS_TO_OKLAB: Matrix3 = [
  [0.210454268309314, 0.7936177747023054, -0.0040720430116193],
  [1.9779985324311684, -2.4285922420485799, 0.450593709617411],
  [0.0259040424655478, 0.7827717124575296, -0.8086757549230774],
];
const OKLAB_TO_LMS: Matrix3 = [
  [1, 0.3963377773761749, 0.2158037573099136],
  [1, -0.1055613458156586, -0.0638541728258133],
  [1, -0.0894841775298119, -1.2914855480194092],
];

/**
 * When both |a| and |b| fall below this, the colour is achromatic: chroma 0, hue 0.
 * Same rule as colorjs.io (1/100 000 of OKLab's ±0.4 reference range), so near-greys
 * don't carry a meaningless hue through round trips.
 */
const ACHROMATIC_AB = 0.8 / 100_000;

export function oklchToOklab([l, c, h]: Oklch): Oklab {
  const rad = (h * Math.PI) / 180;
  return [l, c * Math.cos(rad), c * Math.sin(rad)];
}

export function oklabToOklch([l, a, b]: Oklab): Oklch {
  if (Math.abs(a) < ACHROMATIC_AB && Math.abs(b) < ACHROMATIC_AB) return [l, 0, 0];
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return [l, Math.hypot(a, b), h < 0 ? h + 360 : h];
}

export function oklabToLinearSrgb(lab: Oklab): Rgb {
  const [l, m, s] = multiply(OKLAB_TO_LMS, lab);
  return multiply(XYZ_TO_LINEAR_SRGB, multiply(LMS_TO_XYZ, [l ** 3, m ** 3, s ** 3]));
}

export function linearSrgbToOklab(rgb: Rgb): Oklab {
  const [l, m, s] = multiply(XYZ_TO_LMS, multiply(LINEAR_SRGB_TO_XYZ, rgb));
  return multiply(LMS_TO_OKLAB, [Math.cbrt(l), Math.cbrt(m), Math.cbrt(s)]);
}

/** sRGB transfer function, extended sign-symmetrically so out-of-gamut values survive. */
const encode = (x: number): number => {
  const abs = Math.abs(x);
  const v = abs > 0.0031308 ? 1.055 * abs ** (1 / 2.4) - 0.055 : 12.92 * abs;
  return Math.sign(x) * v;
};
const decode = (x: number): number => {
  const abs = Math.abs(x);
  const v = abs > 0.04045 ? ((abs + 0.055) / 1.055) ** 2.4 : abs / 12.92;
  return Math.sign(x) * v;
};

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

/** Clamps each channel to 0–1 (naive clipping; use toSrgbGamut to keep hue). */
export const clampRgb = ([r, g, b]: Rgb): Rgb => [clamp01(r), clamp01(g), clamp01(b)];

export const linearToSrgb = ([r, g, b]: Rgb): Rgb => [encode(r), encode(g), encode(b)];
export const srgbToLinear = ([r, g, b]: Rgb): Rgb => [decode(r), decode(g), decode(b)];

/** OKLCH to gamma-encoded sRGB. Not clipped: out-of-gamut colours fall outside 0–1. */
export const oklchToSrgb = (c: Oklch): Rgb => linearToSrgb(oklabToLinearSrgb(oklchToOklab(c)));

export const srgbToOklch = (rgb: Rgb): Oklch => oklabToOklch(linearSrgbToOklab(srgbToLinear(rgb)));

const HEX = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;

export function hexToSrgb(hex: string): Rgb {
  const match = HEX.exec(hex);
  if (!match) throw new Error(`Expected a #rrggbb colour, got "${hex}"`);
  const [, r = '', g = '', b = ''] = match;
  return [parseInt(r, 16) / 255, parseInt(g, 16) / 255, parseInt(b, 16) / 255];
}

/** Formats as #rrggbb, clamping each channel to 0–1 first. */
export function srgbToHex(rgb: Rgb): string {
  const byte = (x: number) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, '0');
  const [r, g, b] = clampRgb(rgb);
  return `#${byte(r)}${byte(g)}${byte(b)}`;
}
