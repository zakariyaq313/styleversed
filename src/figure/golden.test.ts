/**
 * The app's figure against the reference compositor that the photo audit signed off. The reference
 * renders each outfit at the photos' full size and then reduces it; the app composes the baked,
 * already-reduced assets. The two differ only where detail is finer than an app pixel (denim stitching,
 * shirt weave, edges), so the comparison bounds the average and the rare pixel, not the single worst one.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FIGURE_H, FIGURE_W } from './assets';
import { composeFigure, floorShadow, photoResponse } from './compose';
import { figurePlan } from './plan';
import { linear, loadFromDisk } from './figure.test-helpers';
import { readPng } from './png.test-helpers';

interface GoldenPiece {
  garment: string;
  rgb: [number, number, number];
}
interface GoldenCase {
  name: string;
  panel: [number, number, number];
  layer: GoldenPiece | null;
  top: GoldenPiece;
  /** Null under a suit. */
  bottom: GoldenPiece | null;
  footwear: GoldenPiece;
}

const GOLDEN = new URL('golden/', import.meta.url).pathname;
const cases = JSON.parse(readFileSync(`${GOLDEN}cases.json`, 'utf8')) as GoldenCase[];

describe('the photo figure matches the reference compositor', () => {
  it.each(cases.map((c) => [c.name, c] as const))('%s', (_, c) => {
    const plan = figurePlan({
      layer: c.layer?.garment ?? null,
      top: c.top.garment,
      bottom: c.bottom?.garment ?? 'suit',
      footwear: c.footwear.garment,
    });
    const layer = c.layer ? linear(c.layer.rgb) : null;
    const garments = loadFromDisk(plan);
    const out = composeFigure(
      plan,
      garments,
      {
        layer,
        top: linear(c.top.rgb),
        bottom: c.bottom ? linear(c.bottom.rgb) : (layer ?? [0, 0, 0]),
        footwear: linear(c.footwear.rgb),
      },
      // The reference paints the photo's light as it is; the app's response to it has its own tests.
      photoResponse,
      false,
    );
    // It also keeps the photo's floor shadow, which the app draws for itself.
    const shoe = garments.get(plan.footwear);
    if (!shoe) throw new Error('No shoes.');
    const shadow = floorShadow(shoe);
    const onFloor = (i: number) =>
      ((shoe.extra[i] ?? 0) > 0 || (shadow[i] ?? 0) > 0) &&
      (shoe.alphaMain[i] ?? 0) + (shoe.alphaSub[i] ?? 0) < 0.99;
    const ref = readPng(`${GOLDEN}${c.name}.png`).rgba;
    const diffs: number[] = [];
    for (let i = 0; i < FIGURE_W * FIGURE_H; i++) {
      if (onFloor(i)) continue;
      const a = (out[i * 4 + 3] ?? 0) / 255;
      for (let k = 0; k < 3; k++) {
        const seen = (out[i * 4 + k] ?? 0) * a + (c.panel[k] ?? 0) * (1 - a);
        diffs.push(Math.abs(seen - (ref[i * 4 + k] ?? 0)));
      }
    }
    diffs.sort((a, b) => a - b);
    const mean = diffs.reduce((s, d) => s + d, 0) / diffs.length;
    const at = (q: number) => diffs[Math.floor(q * (diffs.length - 1))] ?? 0;
    // Measured 2026-12-15: mean 0.09–0.35, 99th percentile 1–6, 99.9th 4–20 levels of 255.
    expect(mean).toBeLessThan(0.5);
    expect(at(0.99)).toBeLessThanOrEqual(8);
    expect(at(0.999)).toBeLessThanOrEqual(25);
  });
});
