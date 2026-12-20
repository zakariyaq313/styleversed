import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { linearToSrgb } from '../color/convert';
import { COLORS } from '../data/colors';
import { FIGURE_ASSETS, FIGURE_H, FIGURE_W, type GarmentPlanes } from './assets';
import {
  composeFigure,
  encodeSrgb,
  floorShadow,
  pieceLinear,
  toneResponse,
  type LinearRgb,
} from './compose';
import { loadFromDisk, loadGarment } from './figure.test-helpers';
import { figurePlan } from './plan';

describe('encodeSrgb', () => {
  it('matches the sRGB transfer function to a hundredth of a level', () => {
    for (let i = 0; i <= 4000; i++) {
      const l = i / 4000;
      const [exact] = linearToSrgb([l, l, l]);
      expect(Math.abs(encodeSrgb(l) - exact * 255)).toBeLessThan(0.01);
    }
  });
});

/** Pixels where a garment is fully opaque and lit: the colour must come out exactly. */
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
    if (alpha[i] === 1 && tone[i] === planes.lit && (region === 'sub' || other[i] === 0) && keep(i))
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
      // Shoes are small: about 7,700 opaque pixels, about 100 of them exactly lit.
      for (const [slot, pixels] of regions)
        expect([slot, pixels.length > 50]).toEqual([slot, true]);
    }
  });

  it('paints every library colour exactly on the lit cloth', () => {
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
            const out = composeFigure(plan, garments, {
              ...colors,
              layer: plan.layer ? layer : null,
            });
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
  it('is transparent where nothing is drawn and opaque on the cloth', () => {
    const plan = figurePlan({
      layer: null,
      top: 'crew-tee',
      bottom: 'jeans',
      footwear: 'leather-sneaker',
    });
    const out = composeFigure(plan, loadFromDisk(plan), {
      layer: null,
      top: [0.5, 0.2, 0.1],
      bottom: [0.1, 0.1, 0.3],
      footwear: [0.8, 0.8, 0.8],
    });
    expect(out.length).toBe(FIGURE_W * FIGURE_H * 4);
    expect([...out.slice(0, 4)]).toEqual([0, 0, 0, 0]);
    const chest = (250 * FIGURE_W + FIGURE_W / 2) * 4;
    expect(out[chest + 3]).toBe(255);
  });

  it('refuses a plan whose assets are not loaded', () => {
    const plan = figurePlan({ layer: null, top: 'crew-tee', bottom: 'jeans', footwear: 'derby' });
    expect(() =>
      composeFigure(plan, new Map(), {
        layer: null,
        top: [0, 0, 0],
        bottom: [0, 0, 0],
        footwear: [0, 0, 0],
      }),
    ).toThrow(/not loaded/);
  });
});

describe('the light on the cloth', () => {
  it('never clips a colour to white, however bright the fold', () => {
    for (const { id, oklch } of COLORS) {
      const color = pieceLinear(oklch);
      for (const lit of [1, 1.3, 1.7]) {
        const light = toneResponse(color, lit);
        expect(light(lit)).toBe(1);
        let last = 0;
        for (let tone = 0; tone <= 7; tone += 0.05) {
          const t = light(tone);
          expect(t).toBeGreaterThanOrEqual(last);
          last = t;
        }
        expect([id, Math.max(...color) * last < 0.97]).toEqual([id, true]);
      }
    }
  });

  it('takes every garment’s lit cloth from past its middle, short of its brightest edges', () => {
    for (const id of Object.keys(FIGURE_ASSETS.assets)) {
      const { lit } = loadGarment(id);
      expect([id, lit > 1 && lit < 1.8]).toEqual([id, true]);
    }
  });
});

describe('the floor shadow', () => {
  const shoes = Object.entries(FIGURE_ASSETS.assets).filter(([, e]) => e.kind === 'shoe');

  it('is soft, under the shoes, and faded out before the edges of the picture', () => {
    for (const [id] of shoes) {
      const shadow = floorShadow(loadGarment(id));
      const at = (x: number, y: number) => shadow[y * FIGURE_W + x] ?? 0;
      let darkest = 0;
      let step = 0;
      for (let y = 0; y < FIGURE_H; y++) {
        for (let x = 1; x < FIGURE_W; x++) {
          darkest = Math.max(darkest, at(x, y));
          step = Math.max(step, Math.abs(at(x, y) - at(x - 1, y)));
        }
        expect(Math.max(at(0, y), at(FIGURE_W - 1, y))).toBeLessThan(0.02);
      }
      expect([id, darkest > 0.3 && darkest < 0.7]).toEqual([id, true]);
      // The photos' own shadows jumped by most of their depth from one pixel to the next.
      expect([id, step < 0.12]).toEqual([id, true]);
      expect(at(FIGURE_W / 2, 600)).toBe(0);
    }
  });
});
