import { describe, expect, it } from 'vitest';
import { composeFigure, pieceLinear } from './compose';
import { loadFromDisk, loadGarment } from './figure.test-helpers';
import { figurePlan } from './plan';
import { createFigureService, type FigureAsk } from './service';

const ASK: FigureAsk = {
  garments: { layer: 'sport-coat', top: 'ocbd', bottom: 'chinos', footwear: 'derby' },
  colors: {
    layer: [0.288, 0.066, 264],
    top: [0.968, 0.007, 116],
    bottom: [0.745, 0.04, 80],
    footwear: [0.468, 0.06, 55],
  },
};

describe('the figure service', () => {
  it('draws what the compositor draws for the same outfit', async () => {
    const service = createFigureService((id) => Promise.resolve(loadGarment(id)));
    const plan = figurePlan(ASK.garments);
    const expected = composeFigure(plan, loadFromDisk(plan), {
      layer: ASK.colors.layer ? pieceLinear(ASK.colors.layer) : null,
      top: pieceLinear(ASK.colors.top),
      bottom: pieceLinear(ASK.colors.bottom),
      footwear: pieceLinear(ASK.colors.footwear),
    });
    expect(await service.draw(ASK)).toEqual(expected);
  });

  it('loads each garment once, however many figures use it', async () => {
    const loads: string[] = [];
    const service = createFigureService((id) => {
      loads.push(id);
      return Promise.resolve(loadGarment(id));
    });
    await Promise.all([
      service.draw(ASK),
      service.draw({ ...ASK, garments: { ...ASK.garments, footwear: 'oxford' } }),
    ]);
    expect(loads.sort()).toEqual(['chinos', 'derby', 'ocbd', 'oxford', 'sport-coat']);
  });

  it('tries a garment again after it failed to load', async () => {
    let fail = true;
    const service = createFigureService((id) => {
      if (fail && id === 'derby') return Promise.reject(new Error('offline'));
      return Promise.resolve(loadGarment(id));
    });
    await expect(service.draw(ASK)).rejects.toThrow('offline');
    fail = false;
    await expect(service.draw(ASK)).resolves.toHaveLength(332 * 880 * 4);
  });

  it('puts a suit on the figure as its jacket and trousers', async () => {
    const loads = new Set<string>();
    const service = createFigureService((id) => {
      loads.add(id);
      return Promise.resolve(loadGarment(id));
    });
    await service.draw({
      ...ASK,
      garments: { layer: 'suit', top: 'dress-shirt', bottom: 'suit', footwear: 'oxford' },
    });
    expect([...loads].sort()).toEqual(['dress-shirt', 'oxford', 'suit-jacket', 'suit-trousers']);
  });
});

describe('what loads first', () => {
  /** Loads that finish when told to, in the order they were asked for. */
  function byHand() {
    const asked: string[] = [];
    const arrive = new Map<string, () => void>();
    const fail = new Map<string, () => void>();
    const service = createFigureService((id) => {
      asked.push(id);
      return new Promise((resolve, reject) => {
        arrive.set(id, () => {
          resolve(loadGarment(id));
        });
        fail.set(id, () => {
          reject(new Error('offline'));
        });
      });
    });
    return { asked, arrive, fail, service };
  }
  const wearing = (footwear: string, top = 'ocbd'): FigureAsk => ({
    garments: { layer: null, top, bottom: 'chinos', footwear },
    colors: { ...ASK.colors, layer: null },
  });
  /** Long enough for anything that was going to start to have started. */
  const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

  it('leaves the figures for later until the ones on screen have their photos', async () => {
    const { asked, arrive, service } = byHand();
    const now = service.draw(wearing('derby'));
    const later = service.draw(wearing('oxford', 'polo'), true);
    await settle();
    expect(asked).toEqual(['ocbd', 'chinos', 'derby']);
    for (const id of ['ocbd', 'chinos', 'derby']) arrive.get(id)?.();
    await now;
    await settle();
    expect(asked.slice(3)).toEqual(['polo', 'oxford']);
    for (const id of ['polo', 'oxford']) arrive.get(id)?.();
    await expect(later).resolves.toHaveLength(332 * 880 * 4);
  });

  it('draws the ones for later one at a time, in order', async () => {
    const { asked, arrive, service } = byHand();
    const first = service.draw(wearing('derby'), true);
    const second = service.draw(wearing('oxford'), true);
    await settle();
    expect(asked).toEqual(['ocbd', 'chinos', 'derby']);
    for (const id of asked) arrive.get(id)?.();
    await first;
    await settle();
    expect(asked.slice(3)).toEqual(['oxford']);
    arrive.get('oxford')?.();
    await second;
  });

  it('never makes a figure on screen wait for the ones for later', async () => {
    const { asked, arrive, service } = byHand();
    void service.draw(wearing('derby'), true);
    void service.draw(wearing('oxford'), true);
    await settle();
    const now = service.draw(wearing('chukka'));
    await settle();
    expect(asked).toEqual(['ocbd', 'chinos', 'derby', 'chukka']);
    for (const id of ['ocbd', 'chinos', 'chukka']) arrive.get(id)?.();
    await expect(now).resolves.toHaveLength(332 * 880 * 4);
  });

  it('carries on after photos that fail, on screen or for later', async () => {
    const { arrive, fail, service } = byHand();
    const now = service.draw(wearing('derby'));
    const later = service.draw(wearing('oxford'), true);
    const last = service.draw(wearing('chukka'), true);
    const failed = Promise.all([
      expect(now).rejects.toThrow('offline'),
      expect(later).rejects.toThrow('offline'),
    ]);
    await settle();
    arrive.get('ocbd')?.();
    arrive.get('chinos')?.();
    fail.get('derby')?.();
    await settle();
    fail.get('oxford')?.();
    await failed;
    await settle();
    arrive.get('chukka')?.();
    await expect(last).resolves.toHaveLength(332 * 880 * 4);
  });
});
