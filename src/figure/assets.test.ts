import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GARMENTS } from '../data/garments';
import { appPx, assetUrls, FIGURE_ASSETS, FIGURE_H, FIGURE_W } from './assets';
import { loadGarment, PUBLIC_FIGURE } from './figure.test-helpers';
import { figurePlan } from './plan';
import { readWebp } from './webp.test-helpers';

const ids = Object.keys(FIGURE_ASSETS.assets);
const inSlot = (slot: string) => GARMENTS.filter((g) => g.slot === slot).map((g) => g.id);

describe('the baked figure assets', () => {
  it('has a photo for every garment in every slot, the variants included', () => {
    const used = new Set<string>();
    for (const layer of [null, ...inSlot('layer')]) {
      for (const top of inSlot('top')) {
        for (const bottom of inSlot('bottom')) {
          const plan = figurePlan({ layer, top, bottom, footwear: inSlot('footwear')[0] ?? '' });
          for (const id of [plan.layer, plan.top, plan.bottom]) if (id) used.add(id);
        }
      }
    }
    for (const shoe of inSlot('footwear'))
      used.add(
        figurePlan({ layer: null, top: 'crew-tee', bottom: 'jeans', footwear: shoe }).footwear,
      );
    for (const id of used) expect(ids).toContain(id);
    // And nothing baked goes unused.
    expect([...used].sort()).toEqual([...ids].sort());
  });

  it.each(ids)(
    '%s: both images are the manifest’s size, and its column lists are one per column',
    (id) => {
      for (const kind of ['tone', 'mask']) {
        const photo = readWebp(`${PUBLIC_FIGURE}${id}.${kind}.webp`);
        expect([photo.width, photo.height]).toEqual([FIGURE_W, FIGURE_H]);
      }
      const entry = FIGURE_ASSETS.assets[id];
      for (const list of [entry?.hem, entry?.low, entry?.opening])
        if (list) expect(list).toHaveLength(FIGURE_W);
    },
  );
});

it('asks for the pictures this manifest was baked with, never an older copy a browser kept', () => {
  const hash = createHash('sha256');
  for (const file of readdirSync(PUBLIC_FIGURE).sort())
    hash.update(readFileSync(PUBLIC_FIGURE + file));
  const version = hash.digest('hex').slice(0, 8);
  expect(assetUrls('polo', '/')).toEqual({
    tone: `/figure/polo.tone.webp?v=${version}`,
    mask: `/figure/polo.mask.webp?v=${version}`,
  });
});

const jackets = ids.filter((id) => FIGURE_ASSETS.assets[id]?.kind === 'layer');

describe('a jacket at the neck', () => {
  it.each(jackets)('%s: its back collar is part of its inside, so a shirt goes in front', (id) => {
    const { alphaMain, alphaSub } = loadGarment(id);
    const x = Math.round(FIGURE_W / 2);
    const at = (plane: Float32Array, y: number) => plane[y * FIGURE_W + x] ?? 0;
    let top = 0;
    while (at(alphaMain, top) < 0.99 && top < FIGURE_H) top++;
    for (let y = top + 4; y < top + 40; y++) expect(at(alphaSub, y), `row ${String(y)}`).toBe(1);
  });

  it.each(jackets)('%s: a collar taller than its own shows above it', (id) => {
    const { extra } = loadGarment(id);
    expect(extra[3 * FIGURE_W + Math.round(FIGURE_W / 2)]).toBe(1);
  });
});

describe('a shirt’s collar (D93)', () => {
  it.each(['ocbd', 'ocbd-untucked', 'dress-shirt', 'polo', 'polo-shorter'])(
    '%s: its fold stays light up to the top on the lit side, not as dark as the inside of the neck',
    (id) => {
      const { alphaMain, toneMain } = loadGarment(id);
      const row = Math.round(appPx(200 - FIGURE_ASSETS.crop[1]));
      const from = row * FIGURE_W;
      const edge = alphaMain.subarray(from, from + FIGURE_W).findIndex((a) => a > 0.8) + 1;
      const fold = toneMain.subarray(from + edge, from + edge + 3);
      expect(fold.reduce((sum, t) => sum + t, 0) / 3).toBeGreaterThan(1.1);
    },
  );
});
