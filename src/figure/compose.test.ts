import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { linearToSrgb } from '../color/convert';
import { COLORS } from '../data/colors';
import { FIGURE_ASSETS, FIGURE_H, FIGURE_W, type GarmentPlanes } from './assets';
import {
  composeFigure,
  darkness,
  encodeSrgb,
  floorShadow,
  paleness,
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

  it('paints every library colour on the lit cloth: exactly, a little lighter when it is dark, a touch less bright when it is pale', () => {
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
              // Dark cloth throws some light back (D70), but black must never turn into grey.
              const lift = darkness(colors[slot]) > 0 ? 24 : 0;
              // Pale cloth keeps some room above it for its seams and folds (D89).
              const drop = paleness(colors[slot]) > 0 ? 10 : 0;
              let worst = 0;
              for (const i of pixels) {
                for (let k = 0; k < 3; k++) {
                  const over = (out[i * 4 + k] ?? 0) - (want[k] ?? 0);
                  worst = Math.max(worst, -over - drop, over - lift);
                }
              }
              // Beyond that, rounding to a whole level is the only difference allowed.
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

  it('leaves no gap where a jacket’s back collar meets the front of it', () => {
    for (const layer of ['suit', 'sport-coat', 'unstructured-blazer', 'denim-jacket', 'overcoat']) {
      const plan = figurePlan({ layer, top: 'crew-tee', bottom: 'jeans', footwear: 'derby' });
      const garments = loadFromDisk(plan);
      const jacket = garments.get(plan.layer ?? '');
      const color = pieceLinear([0.5, 0.05, 60]);
      const out = composeFigure(plan, garments, {
        layer: color,
        top: color,
        bottom: color,
        footwear: color,
      });
      let gaps = 0;
      jacket?.alphaMain.forEach((a, i) => {
        if (a === 1 && out[i * 4 + 3] !== 255) gaps++;
      });
      expect(gaps, layer).toBe(0);
    }
  });

  it('leaves no gap where a sole meets the upper', () => {
    const soled = Object.entries(FIGURE_ASSETS.assets).filter(([, e]) => e.sole);
    expect(soled.length).toBeGreaterThan(0);
    for (const [footwear] of soled) {
      const plan = figurePlan({ layer: null, top: 'crew-tee', bottom: 'shorts', footwear });
      const garments = loadFromDisk(plan);
      const { alphaMain, alphaSub } = loadGarment(footwear);
      const color = pieceLinear([0.5, 0.05, 60]);
      const out = composeFigure(plan, garments, {
        layer: null,
        top: color,
        bottom: color,
        footwear: color,
      });
      // Pixels both regions share, with the shoe all round them: inside it, not on its outline.
      const inside = (i: number) => (alphaMain[i] ?? 0) + (alphaSub[i] ?? 0) > 0.99;
      const around = [-3, 3, -3 * FIGURE_W, 3 * FIGURE_W];
      let gaps = 0;
      alphaMain.forEach((a, i) => {
        if (a <= 0 || !alphaSub[i] || !around.every((d) => inside(i + d))) return;
        if ((out[i * 4 + 3] ?? 0) < 254) gaps++;
      });
      expect(gaps, footwear).toBe(0);
    }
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

describe('soles', () => {
  /** The average colour of a shoe's sole, where the upper doesn't reach. */
  const soleOf = (footwear: string, color: LinearRgb): number[] => {
    const plan = figurePlan({ layer: null, top: 'crew-tee', bottom: 'shorts', footwear });
    const out = composeFigure(plan, loadFromDisk(plan), {
      layer: null,
      top: color,
      bottom: color,
      footwear: color,
    });
    const { alphaMain, alphaSub } = loadGarment(footwear);
    const sum = [0, 0, 0];
    let n = 0;
    alphaSub.forEach((a, i) => {
      if (a < 1 || (alphaMain[i] ?? 0) > 0) return;
      n++;
      for (let k = 0; k < 3; k++) sum[k] = (sum[k] ?? 0) + (out[i * 4 + k] ?? 0);
    });
    expect(n).toBeGreaterThan(200);
    return sum.map((v) => v / n);
  };

  it('gives the leather lace-ups a sole darker than their leather', () => {
    for (const footwear of ['oxford', 'derby']) {
      const { toneMain, alphaMain } = loadGarment(footwear);
      // The front of the sole: the last rows of the shoe.
      const rows = [...alphaMain.keys()].filter((i) => (alphaMain[i] ?? 0) === 1);
      const bottom = Math.floor((rows.at(-1) ?? 0) / FIGURE_W);
      const sole = rows.filter((i) => Math.floor(i / FIGURE_W) >= bottom - 4);
      const tone = sole.reduce((sum, i) => sum + (toneMain[i] ?? 0), 0) / sole.length;
      expect([footwear, tone < 0.4]).toEqual([footwear, true]);
    }
  });

  it('keeps a desert boot’s crepe sole tan, whatever colour the boot is', () => {
    const olive = soleOf('chukka', pieceLinear([0.51, 0.08, 120]));
    expect(olive).toEqual(soleOf('chukka', pieceLinear([0.22, 0, 0])));
    const [r = 0, g = 0, b = 0] = olive;
    expect(r).toBeGreaterThan(g + 10);
    expect(g).toBeGreaterThan(b + 15);
  });
});

const range = (from: number, to: number): number[] =>
  Array.from({ length: to - from }, (_, k) => from + k);

describe('a top below a short jacket', () => {
  it('reaches the hips when it is a T-shirt or a polo, so no trousers show beside it', () => {
    for (const layer of ['denim-jacket', 'bomber']) {
      for (const top of ['crew-tee', 'polo']) {
        const plan = figurePlan({ layer, top, bottom: 'chinos', footwear: 'derby' });
        const garments = loadFromDisk(plan);
        const out = composeFigure(
          plan,
          garments,
          { layer: [0, 0, 0], top: [0, 0.6, 0], bottom: [0.6, 0, 0], footwear: [0, 0, 0] },
          toneResponse,
          false,
        );
        // A few rows above the hem, clear of its curve at the sides.
        const hem = Math.min(...(garments.get(plan.top)?.entry.hem ?? []).filter((h) => h > 300));
        let trousers = 0;
        for (let x = 0; x < FIGURE_W; x++) {
          const p = ((Math.floor(hem) - 4) * FIGURE_W + x) * 4;
          if ((out[p] ?? 0) > 60 && (out[p + 3] ?? 0) > 128) trousers++;
        }
        expect([layer, top, trousers]).toEqual([layer, top, 0]);
      }
    }
  });

  it('never shows a long sleeve in the gap between the jacket’s arm and its body', () => {
    for (const layer of ['denim-jacket', 'bomber']) {
      for (const top of ['sweatshirt', 'crew-knit', 'ocbd']) {
        const plan = figurePlan({ layer, top, bottom: 'jeans', footwear: 'derby' });
        const garments = loadFromDisk(plan);
        const out = composeFigure(
          plan,
          garments,
          { layer: [0, 0, 0], top: [0, 0.6, 0], bottom: [0.6, 0, 0], footwear: [0, 0, 0] },
          toneResponse,
          false,
        );
        const low = garments.get(layer)?.entry.low ?? [];
        const jacket = loadGarment(layer).alphaMain;
        let sleeve = 0;
        // Below the jacket's sleeve, above its body's hem, either side of the body.
        for (const x of [...range(56, 72), ...range(256, 272)]) {
          for (let y = Math.ceil(low[x] ?? 0) - 4; y < 325; y++) {
            const i = y * FIGURE_W + x;
            if ((jacket[i] ?? 0) < 0.02 && (out[i * 4 + 1] ?? 0) > 20) sleeve++;
          }
        }
        expect([layer, top, sleeve]).toEqual([layer, top, 0]);
      }
    }
  });
});

describe('pale clothes (D89)', () => {
  const library = (id: string): LinearRgb => {
    const c = COLORS.find((x) => x.id === id);
    if (!c) throw new Error(`No colour ${id}`);
    return pieceLinear(c.oklch);
  };
  const level = (id: string, tone: number): number => {
    const color = library(id);
    return encodeSrgb(color[1] * toneResponse(color, 1).shade(tone));
  };

  it('keeps their seams and folds in the light', () => {
    // A seam on the lit side is about a tenth darker than the cloth round it.
    for (const id of ['optic-white', 'cream', 'ecru'])
      expect([id, level(id, 1.18) - level(id, 1.06) > 3]).toEqual([id, true]);
  });

  it('shows the lit cloth only a touch less bright than its colour', () => {
    for (const id of ['optic-white', 'cream', 'ecru', 'light-blue']) {
      const under = encodeSrgb(library(id)[1]) - level(id, 1);
      expect([id, under > 0 && under < 10]).toEqual([id, true]);
    }
  });

  it('leaves every other colour as it was', () => {
    for (const id of ['camel', 'olive', 'navy', 'mid-grey', 'black'])
      expect([id, toneResponse(library(id), 1.3).shade(1.3)]).toEqual([id, 1]);
  });
});

describe('the light on the cloth', () => {
  it('never clips a colour to white, however bright the fold', () => {
    for (const { id, oklch } of COLORS) {
      const color = pieceLinear(oklch);
      for (const lit of [1, 1.3, 1.7]) {
        const { shade, gloss } = toneResponse(color, lit, 'leather');
        expect(shade(lit)).toBeCloseTo(1 - 0.07 * paleness(color), 10);
        let last = 0;
        for (let tone = 0; tone <= 7; tone += 0.05) {
          const t = shade(tone) * Math.max(...color) + (gloss?.(Math.min(tone, lit * 1.6)) ?? 0);
          expect(t).toBeGreaterThanOrEqual(last);
          last = t;
        }
        expect([id, last < 0.97]).toEqual([id, true]);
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

describe('dark clothes (D70)', () => {
  const plan = figurePlan({
    layer: 'suit',
    top: 'dress-shirt',
    bottom: 'suit',
    footwear: 'oxford',
  });
  const garments = loadFromDisk(plan);
  const library = (id: string): LinearRgb => {
    const c = COLORS.find((x) => x.id === id);
    if (!c) throw new Error(`No colour ${id}`);
    return pieceLinear(c.oklch);
  };
  const wear = (suit: string, shoes: string, shadows = true) =>
    composeFigure(
      plan,
      garments,
      {
        layer: library(suit),
        top: library('optic-white'),
        bottom: library(suit),
        footwear: library(shoes),
      },
      toneResponse,
      shadows,
    );
  /** The green level at a share of the way from a piece's darkest pixel to its lightest. */
  const spread = (out: Uint8ClampedArray, id: string, low: number, high: number): number => {
    const alpha = garments.get(id)?.alphaMain ?? new Float32Array();
    const levels: number[] = [];
    alpha.forEach((a, i) => {
      if (a === 1) levels.push(out[i * 4 + 1] ?? 0);
    });
    levels.sort((a, b) => a - b);
    const at = (share: number) => levels[Math.floor(share * (levels.length - 1))] ?? 0;
    return at(high) - at(low);
  };

  it('gives black shoes a shape: their lit parts stand well clear of their shaded ones', () => {
    // Under 25 levels, which is what the dye alone gives, they are a silhouette.
    expect(spread(wear('navy', 'black'), 'oxford', 0.25, 0.97)).toBeGreaterThan(40);
  });

  it('adds nothing to a colour that is light enough as it is', () => {
    for (const id of ['light-grey', 'camel', 'tan', 'light-blue', 'optic-white']) {
      expect([id, toneResponse(library(id), 1.3, 'leather').gloss]).toEqual([id, null]);
    }
  });

  it('casts the jacket’s shadow on the trousers, not on the jacket or past the clothes', () => {
    const [cast, plain] = [wear('espresso', 'black'), wear('espresso', 'black', false)];
    const jacket = garments.get('suit-jacket');
    let darker = 0;
    for (let i = 0; i < cast.length / 4; i++) {
      const drop = (plain[i * 4] ?? 0) - (cast[i * 4] ?? 0);
      if (drop > 5) darker++;
      const outside = (jacket?.alphaMain[i] ?? 0) === 1 && (jacket?.alphaSub[i] ?? 0) === 0;
      if (outside || (plain[i * 4 + 3] ?? 0) === 0) expect(drop).toBe(0);
    }
    expect(darker).toBeGreaterThan(1000);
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
