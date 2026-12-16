import { describe, expect, it } from 'vitest';
import { composeFigure, pieceLinear } from './compose';
import { loadFromDisk, loadGarment } from './figure.test-helpers';
import { figurePlan } from './plan';
import { createFigureService, panelSrgb, type FigureAsk } from './service';

const ASK: FigureAsk = {
  garments: { layer: 'sport-coat', top: 'ocbd', bottom: 'chinos', footwear: 'derby' },
  colors: {
    layer: [0.288, 0.066, 264],
    top: [0.968, 0.007, 116],
    bottom: [0.745, 0.04, 80],
    footwear: [0.468, 0.06, 55],
  },
  panel: [0.255, 0.004, 260],
};

describe('the figure service', () => {
  it('draws what the compositor draws for the same outfit', async () => {
    const service = createFigureService((id) => Promise.resolve(loadGarment(id)));
    const plan = figurePlan(ASK.garments);
    const expected = composeFigure(
      plan,
      loadFromDisk(plan),
      {
        layer: ASK.colors.layer ? pieceLinear(ASK.colors.layer) : null,
        top: pieceLinear(ASK.colors.top),
        bottom: pieceLinear(ASK.colors.bottom),
        footwear: pieceLinear(ASK.colors.footwear),
      },
      panelSrgb(ASK.panel),
    );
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
