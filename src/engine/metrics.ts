/**
 * Derived values the rules read (docs/styling-rules.md, "Terms"). Pure; no React.
 */
import { deltaEOK } from '../color/gamut';
import type { ColorId, FabricColor } from '../data/colors';
import type { Formality } from '../data/garments';
import { OCCASIONS } from '../data/occasions';
import type { Occasion } from '../data/occasions';
import type { Piece, ResolvedOutfit } from './resolve';

/** C at or above this is chromatic; below it a colour reads as white, grey or black. */
export const CHROMA_MIN = 0.02;
/** Chromatic colours within this many degrees of hue are one family. */
export const HUE_FAMILY_DEG = 25;
/** Top-to-bottom ΔL bands (R2). */
export const CONTRAST_HIGH = 0.3;
export const CONTRAST_BALANCED = 0.15;
/** R4: a Tonal outfit's clothing spans at least this much lightness. */
export const TONAL_SPAN = 0.25;

export const lightness = (c: FabricColor): number => c.oklch[0];
export const chroma = (c: FabricColor): number => c.oklch[1];
export const isChromatic = (c: FabricColor): boolean => chroma(c) >= CHROMA_MIN;
export const deltaL = (a: FabricColor, b: FabricColor): number =>
  Math.abs(lightness(a) - lightness(b));

/** ΔE: deltaEOK, the distance in OKLab. */
export const colorDistance = (a: FabricColor, b: FabricColor): number => deltaEOK(a.oklch, b.oklch);

export function hueDistance(a: FabricColor, b: FabricColor): number {
  const d = Math.abs(a.oklch[2] - b.oklch[2]) % 360;
  return d > 180 ? 360 - d : d;
}

export function sameHueFamily(a: FabricColor, b: FabricColor): boolean {
  const ca = isChromatic(a);
  const cb = isChromatic(b);
  if (!ca && !cb) return true;
  if (ca !== cb) return false;
  return hueDistance(a, b) <= HUE_FAMILY_DEG;
}

export type ContrastBand = 'high' | 'balanced' | 'soft';

export function contrastBand(top: FabricColor, bottom: FabricColor): ContrastBand {
  const d = deltaL(top, bottom);
  if (d >= CONTRAST_HIGH) return 'high';
  if (d >= CONTRAST_BALANCED) return 'balanced';
  return 'soft';
}

/** The clothing slots in order (layer, top, bottom). A suit appears twice: it fills two slots. */
export function clothing(o: ResolvedOutfit): Piece[] {
  return o.layer ? [o.layer, o.top, o.bottom] : [o.top, o.bottom];
}

/** Each garment once (a suit once), in slot order, footwear last. */
export function garmentPieces(o: ResolvedOutfit): Piece[] {
  const suit = o.layer?.garment === o.bottom.garment;
  return [...(o.layer ? [o.layer] : []), o.top, ...(suit ? [] : [o.bottom]), o.footwear];
}

/** A pair of clothing pieces in different hue families. */
export const TONAL_APART = 1;
/** A pair of clothing pieces at least TONAL_SPAN apart in lightness. */
export const TONAL_SPANS = 2;

/**
 * R4 per pair of clothing pieces (a suit counts in both its slots): every pair in one family is
 * "no pair apart", and the lightest-to-darkest span is the widest pair's. `a` may be a missing
 * layer.
 */
export function tonalBits(a: Piece | null, b: Piece): number {
  if (!a) return 0;
  return (
    (sameHueFamily(a.color, b.color) ? 0 : TONAL_APART) |
    (deltaL(a.color, b.color) >= TONAL_SPAN ? TONAL_SPANS : 0)
  );
}

/** R4 from the OR of the clothing pairs' tonalBits. */
export const tonalFromBits = (bits: number): boolean => bits === TONAL_SPANS;

/**
 * R4: all clothing in one hue family (all-achromatic counts as one), spanning ΔL ≥ 0.25 from
 * lightest to darkest.
 */
export function isTonal(o: ResolvedOutfit): boolean {
  return tonalFromBits(
    tonalBits(o.layer, o.top) | tonalBits(o.layer, o.bottom) | tonalBits(o.top, o.bottom),
  );
}

/** A colour outside the garment's usual list: less common, or not listed at all (D31). */
export const isRare = ({ garment, color }: Piece): boolean =>
  !garment.colors.includes(color.id as ColorId);

export interface Range {
  min: number;
  max: number;
}

/** A garment's range for this colour: outside `peakColors` it tops out one level lower. */
export function pieceRange({ garment, color }: Piece): Range {
  const { min, max } = garment.formality;
  const peak = garment.peakColors;
  const top = peak && !peak.includes(color.id as ColorId) ? Math.max(min, max - 1) : max;
  return { min, max: top };
}

/** Levels between two ranges: 0 when they overlap. */
export function rangeGap(a: Range, b: Range): number {
  return Math.max(0, Math.max(a.min, b.min) - Math.min(a.max, b.max));
}

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));

function median(xs: readonly number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length / 2;
  return s.length % 2 ? (s[Math.floor(mid)] ?? 0) : ((s[mid - 1] ?? 0) + (s[mid] ?? 0)) / 2;
}

/**
 * The outfit's formality (R7): the median of each piece's level nearest the occasion's target
 * (or, with no target, nearest the median of the pieces' midpoints). `nudged` adds half the
 * mean colour `formalityBias` (±0.5 at most), clamped to 1–5. Gates read `base`; scores read
 * `nudged`.
 */
export function outfitLevel(
  o: ResolvedOutfit,
  occasion: Occasion,
): { base: number; nudged: number } {
  if (o.levels?.occasion === occasion) return o.levels;
  const pieces = garmentPieces(o);
  const ranges = pieces.map(pieceRange);
  const target: Formality | null = OCCASIONS[occasion].target;
  const ref = target ?? median(ranges.map((r) => (r.min + r.max) / 2));
  const base = median(ranges.map((r) => clamp(ref, r.min, r.max)));
  const bias = pieces.reduce((sum, p) => sum + p.color.formalityBias, 0) / pieces.length;
  return { base, nudged: clamp(base + bias / 2, 1, 5) };
}
