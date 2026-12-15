import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { linearToSrgb } from '../color/convert';
import { COLORS } from '../data/colors';
import { FIGURE_H, FIGURE_W, type GarmentPlanes } from './assets';
import { composeFigure, encodeSrgb, pieceLinear, type LinearRgb } from './compose';
import { loadFromDisk } from './figure.test-helpers';
import { figurePlan } from './plan';

const PANEL = [33.6, 34.8, 36.8] as const;

describe('encodeSrgb', () => {
  it('matches the sRGB transfer function to a hundredth of a level', () => {
    for (let i = 0; i <= 4000; i++) {
      const l = i / 4000;
      const [exact] = linearToSrgb([l, l, l]);
      expect(Math.abs(encodeSrgb(l) - exact * 255)).toBeLessThan(0.01);
    }
  });
});

/** Pixels where a region is fully opaque and its tone is exactly 1: the colour must come out exactly. */
function exactPixels(
  planes: GarmentPlanes,
  region: 'main' | 'sub',
  keep: (i: number) => boolean,
): number[] {
  const alpha = region === 'main' ? planes.alphaMain : planes.alphaSub;
  const tone = region === 'main' ? planes.toneMain : planes.toneSub;
  const other = region === 'main' ? planes.alphaSub : planes.alphaMain;
  const out: number[] = [];
  for (let i = 0; i < alpha.length; i++) {
    if (alpha[i] === 1 && tone[i] === 1 && (region === 'sub' || other[i] === 0) && keep(i))
      out.push(i);
  }
  return out;
}

describe('colour accuracy', () => {
  type Slot = 'layer' | 'top' | 'bottom' | 'footwear';
  const free =
    (...over: GarmentPlanes[]) =>
    (i: number) =>
      over.every((o) => o.alphaMain[i] === 0 && o.alphaSub[i] === 0);

  // Each piece where nothing else is drawn over it: the jacket over a tee, and a tee, chinos and Derbies without one.
  function outfit(layerId: string | null) {
    const plan = figurePlan({
      layer: layerId,
      top: 'crew-tee',
      bottom: 'chinos',
      footwear: 'derby',
    });
    const garments = loadFromDisk(plan);
    const g = (id: string): GarmentPlanes => {
      const planes = garments.get(id);
      if (!planes) throw new Error(`${id} is not loaded`);
      return planes;
    };
    const [top, bottom, shoe] = [g(plan.top), g(plan.bottom), g(plan.footwear)];
    const regions: [Slot, number[]][] = plan.layer
      ? [['layer', exactPixels(g(plan.layer), 'main', () => true)]]
      : [
          ['top', exactPixels(top, 'main', () => true)],
          // Well below the hem, where its soft shadow has faded to nothing.
          ['bottom', exactPixels(bottom, 'main', (i) => free(top)(i) && i > 600 * FIGURE_W)],
          ['footwear', exactPixels(shoe, 'main', free(bottom))],
        ];
    return { plan, garments, regions };
  }
  const outfits = [outfit('sport-coat'), outfit(null)];

  it('finds plenty of such pixels on every piece', () => {
    for (const { regions } of outfits) {
      // Shoes are small: about 7,700 opaque pixels, about 100 of them at exactly tone 1.
      for (const [slot, pixels] of regions)
        expect([slot, pixels.length > 50]).toEqual([slot, true]);
    }
  });

  it('paints every library colour exactly where the tone is 1', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom(...COLORS), { minLength: 4, maxLength: 4 }),
        (picked) => {
          const [layer, top, bottom, footwear] = picked.map((p) => pieceLinear(p.oklch)) as [
            LinearRgb,
            LinearRgb,
            LinearRgb,
            LinearRgb,
          ];
          const colors = { layer, top, bottom, footwear };
          for (const { plan, garments, regions } of outfits) {
            const out = composeFigure(
              plan,
              garments,
              { ...colors, layer: plan.layer ? layer : null },
              PANEL,
            );
            for (const [slot, pixels] of regions) {
              const want = linearToSrgb(colors[slot]).map((v) => v * 255);
              let worst = 0;
              for (const i of pixels) {
                for (let k = 0; k < 3; k++) {
                  worst = Math.max(worst, Math.abs((out[i * 4 + k] ?? 0) - (want[k] ?? 0)));
                }
              }
              // Rounding to a whole level is the only difference allowed.
              expect([slot, worst <= 0.5 + 1e-3]).toEqual([slot, true]);
            }
          }
        },
      ),
      { numRuns: 12 },
    );
    // Two dozen full compositions: seconds when the whole suite runs in parallel.
  }, 20_000);
});

describe('the canvas', () => {
  it('is the panel wherever nothing is drawn, fully opaque everywhere', () => {
    const plan = figurePlan({
      layer: null,
      top: 'crew-tee',
      bottom: 'jeans',
      footwear: 'leather-sneaker',
    });
    const out = composeFigure(
      plan,
      loadFromDisk(plan),
      { layer: null, top: [0.5, 0.2, 0.1], bottom: [0.1, 0.1, 0.3], footwear: [0.8, 0.8, 0.8] },
      PANEL,
    );
    expect(out.length).toBe(FIGURE_W * FIGURE_H * 4);
    expect([out[0], out[1], out[2], out[3]]).toEqual([34, 35, 37, 255]);
    for (let p = 3; p < out.length; p += 4) expect(out[p]).toBe(255);
  });

  it('refuses a plan whose assets are not loaded', () => {
    const plan = figurePlan({ layer: null, top: 'crew-tee', bottom: 'jeans', footwear: 'derby' });
    expect(() =>
      composeFigure(
        plan,
        new Map(),
        { layer: null, top: [0, 0, 0], bottom: [0, 0, 0], footwear: [0, 0, 0] },
        PANEL,
      ),
    ).toThrow(/not loaded/);
  });
});
