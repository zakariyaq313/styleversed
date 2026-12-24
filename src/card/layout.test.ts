import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../color/contrast';
import { COLORS, type FabricColor } from '../data/colors';
import { EVENTS } from '../data/occasions';
import { GARMENTS } from '../data/garments';
import { resolve, type OutfitIds, type ResolvedOutfit } from '../engine/resolve';
import { deriveTheme, themeItems } from '../theme/deriveTheme';
import {
  CARD,
  layoutCard,
  type CardInput,
  type CardLayout,
  type Draw,
  type Measure,
} from './layout';

/**
 * A stand-in for the canvas's measureText: a generous width per character for each face, so a
 * layout that fits here fits the real fonts (the renderer's own test measures them).
 */
const measure: Measure = (text, style) => {
  const per = style.font === 'display' ? 0.62 : style.weight >= 600 ? 0.58 : 0.54;
  return text.length * style.size * (per + style.tracking);
};
/** A wider face still: shrinking must keep everything inside its box. */
const wide: Measure = (text, style) => measure(text, style) * 1.2;

const FRIENDS_0: OutfitIds = {
  layer: ['unstructured-blazer', 'olive'],
  top: ['ocbd', 'light-blue'],
  bottom: ['wool-trousers', 'mid-grey'],
  footwear: ['penny-loafer', 'espresso'],
};
const FRIENDS_5: OutfitIds = {
  layer: null,
  top: ['ocbd', 'optic-white'],
  bottom: ['wool-trousers', 'mid-grey'],
  footwear: ['penny-loafer', 'espresso'],
};
const SUIT: OutfitIds = {
  layer: ['suit', 'navy'],
  top: ['dress-shirt', 'optic-white'],
  footwear: ['oxford', 'black'],
};

function input(ids: OutfitIds, over: Partial<CardInput> = {}): CardInput {
  const outfit = resolve(ids);
  return {
    outfit,
    name: 'Balanced Neutrals',
    effect: 'Easy contrast',
    event: 'friends',
    level: 3,
    stamp: 'classic',
    ground: deriveTheme(themeItems(outfit), 'light').tokens.stage,
    ...over,
  };
}

/** The outfit with its jacket in any library colour (the jacket's block is the tallest). */
const withLayer = (o: ResolvedOutfit, color: FabricColor): ResolvedOutfit =>
  o.layer ? { ...o, layer: { ...o.layer, color } } : o;

const texts = (c: CardLayout) =>
  c.draws.filter((d): d is Extract<Draw, { kind: 'text' }> => d.kind === 'text');
const rects = (c: CardLayout) =>
  c.draws.filter((d): d is Extract<Draw, { kind: 'rect' }> => d.kind === 'rect');
const text = (c: CardLayout, s: string) => texts(c).find((t) => t.text === s);

describe('layoutCard: the approved card (OC11)', () => {
  const card = layoutCard(input(FRIENDS_0), measure);

  it('is 1080 × 1512 on the backdrop it is given', () => {
    expect([card.width, card.height]).toEqual([CARD.width, CARD.height]);
    const [ground] = card.draws;
    expect(ground).toMatchObject({ kind: 'rect', x: 0, y: 0, w: 1080, h: 1512 });
    expect(ground).toHaveProperty('fill', input(FRIENDS_0).ground);
  });

  it('names the outfit on two lines, the brand above, the event and level below', () => {
    expect(text(card, 'Balanced')?.style).toMatchObject({ font: 'display', size: 108 });
    expect(text(card, 'Neutrals')?.style.size).toBe(108);
    expect(text(card, 'SuitTheDay')?.style.font).toBe('display');
    expect(text(card, 'For meeting friends')?.style.weight).toBe(700);
    expect(text(card, 'Easy contrast · Smart casual')).toBeTruthy();
    const y = (s: string) => text(card, s)?.y ?? NaN;
    expect(y('SuitTheDay')).toBeLessThan(y('Balanced'));
    expect(y('Balanced')).toBeLessThan(y('Neutrals'));
    expect(y('Neutrals')).toBeLessThan(y('For meeting friends'));
    expect(y('For meeting friends')).toBeLessThan(y('Easy contrast · Smart casual'));
  });

  it('gives the site’s address beside the brand, on its line, smaller and quieter', () => {
    const brand = text(card, 'SuitTheDay');
    const address = text(card, 'suittheday.com');
    expect(address?.y).toBe(brand?.y);
    expect(address?.style).toMatchObject({ font: 'body', weight: 400 });
    expect(address?.style.size).toBeLessThan(brand?.style.size ?? 0);
    const brandEnd = (brand?.x ?? 0) + (brand ? measure(brand.text, brand.style) : 0);
    expect(address?.x).toBeGreaterThan(brandEnd);
  });

  it('stands the figure in the middle of the left column, 1070 tall, 44 from the bottom', () => {
    const fig = card.draws.find((d) => d.kind === 'figure');
    expect(fig).toBeTruthy();
    if (fig?.kind !== 'figure') return;
    expect(fig.h).toBe(1070);
    expect(fig.w).toBeCloseTo((1070 * 332) / 880, 6);
    expect(fig.x + fig.w / 2).toBeCloseTo(760 / 2, 6);
    expect(fig.y + fig.h).toBe(1512 - 44);
  });

  it('gives each piece a block in the right column, by its area', () => {
    const blocks = rects(card).filter((r) => r.x === 760);
    [0.3, 0.25, 0.35, 0.1].forEach((w, i) => {
      expect(blocks[i]?.h).toBeCloseTo(w * 1512, 6);
    });
    expect((blocks[3]?.y ?? 0) + (blocks[3]?.h ?? 0)).toBeCloseTo(1512, 6);
    expect(blocks.map((b) => b.w)).toEqual([320, 320, 320, 320]);
    expect(blocks[0]?.y).toBe(0);
    for (const s of [
      'Olive',
      'Soft blazer',
      'Light Blue',
      'Casual shirt',
      'Mid Grey',
      'Formal trousers',
      'Espresso',
      'Leather loafers',
    ]) {
      expect(text(card, s), s).toBeTruthy();
    }
  });

  it('stamps the outfits that earn it, each with its word', () => {
    const stamped = (stamp: CardInput['stamp']) => layoutCard(input(FRIENDS_0, { stamp }), measure);
    expect(text(card, 'Classic.')).toBeTruthy();
    expect(text(stamped('effortless'), 'Effortless.')).toBeTruthy();
    expectFits(stamped('effortless'), measure);
    expect(rects(stamped(null)).some((r) => r.rotate)).toBe(false);
  });

  it('describes itself for screen readers', () => {
    expect(card.alt).toBe(
      'Balanced Neutrals, for meeting friends: olive soft blazer, light blue casual shirt, mid grey formal trousers, espresso leather loafers.',
    );
  });

  it('is the same every time', () => {
    expect(layoutCard(input(FRIENDS_0), measure)).toEqual(card);
  });
});

describe('layoutCard: other outfits', () => {
  it('without a jacket, three blocks share the column', () => {
    const blocks = rects(layoutCard(input(FRIENDS_5), measure)).filter((r) => r.x === 760);
    expect(blocks).toHaveLength(3);
    const total = 0.25 + 0.35 + 0.1;
    blocks.forEach((b, i) => {
      expect(b.h).toBeCloseTo((([0.25, 0.35, 0.1][i] ?? 0) / total) * 1512, 6);
    });
  });

  it('a suit is one block', () => {
    const card = layoutCard(
      input(SUIT, { name: 'Business Classic', event: 'interview', level: 5 }),
      measure,
    );
    const blocks = rects(card).filter((r) => r.x === 760);
    expect(blocks).toHaveLength(3);
    expect(text(card, 'Suit')).toBeTruthy();
    expect(text(card, 'Easy contrast · Business formal')).toBeTruthy();
    expect(text(card, 'For a job interview')).toBeTruthy();
  });

  it('leaves the event out when there is none', () => {
    const card = layoutCard(input(FRIENDS_0, { event: 'none' }), measure);
    expect(texts(card).some((t) => t.text.startsWith('For '))).toBe(false);
    expect(card.alt.startsWith('Balanced Neutrals: olive')).toBe(true);
  });
});

/** Every text inside its box and the card; nothing over the figure's head. */
function expectFits(card: CardLayout, m: Measure) {
  const fig = card.draws.find((d) => d.kind === 'figure');
  for (const t of texts(card)) {
    const w = m(t.text, t.style);
    expect(w, t.text).toBeLessThanOrEqual(t.maxWidth + 1e-6);
    const left = t.x;
    expect(left, t.text).toBeGreaterThanOrEqual(0);
    expect(left + w, t.text).toBeLessThanOrEqual(CARD.width);
    expect(t.y, t.text).toBeLessThanOrEqual(CARD.height);
    // The title block ends above the figure's head (the block texts sit in the right column).
    if (fig?.kind === 'figure' && t.x < 760 && !t.rotate) expect(t.y, t.text).toBeLessThan(fig.y);
  }
}

describe('layoutCard: fit with the longest names', () => {
  const NAMES = [
    'Smart Casual High-Low',
    'Balanced Neutrals',
    'Business Classic',
    'Tonal Earth',
    'Colour Pop',
  ];
  const longest = <T>(xs: readonly T[], by: (x: T) => string) =>
    [...xs].sort((a, b) => by(b).length - by(a).length)[0];

  it.each([
    ['the usual measure', measure],
    ['a wider face', wide],
  ] as const)('fits every strategy name and event (%s)', (_, m) => {
    for (const name of NAMES) {
      for (const event of EVENTS) {
        expectFits(
          layoutCard(
            input(FRIENDS_0, { name, event: event.id, effect: 'A crisp light-dark split' }),
            m,
          ),
          m,
        );
      }
    }
  });

  it.each([
    ['the usual measure', measure],
    ['a wider face', wide],
  ] as const)('fits the longest colour and garment names (%s)', (_, m) => {
    const colour = longest(COLORS, (c) => c.name);
    const shoe = longest(
      GARMENTS.filter((g) => g.slot === 'footwear'),
      (g) => g.plural,
    );
    const top = longest(
      GARMENTS.filter((g) => g.slot === 'top'),
      (g) => g.name,
    );
    if (!colour || !shoe || !top) throw new Error('No data');
    const outfit = resolve({
      ...FRIENDS_0,
      top: [top.id, top.colors[0] ?? 'navy'],
      footwear: [shoe.id, shoe.colors[0] ?? 'black'],
    });
    const card = layoutCard({ ...input(FRIENDS_0), outfit: withLayer(outfit, colour) }, m);
    expectFits(card, m);
  });
});

describe('layoutCard: contrast', () => {
  it('every block colour in the library carries its text at 4.5:1', () => {
    for (const c of COLORS) {
      const card = layoutCard(
        input(FRIENDS_0, { outfit: withLayer(resolve(FRIENDS_0), c) }),
        measure,
      );
      const block = rects(card).find((r) => r.x === 760 && r.y === 0);
      const label = text(card, c.name);
      if (!block || !label) throw new Error(c.id);
      expect(contrastRatio(label.fill, block.fill), c.id).toBeGreaterThanOrEqual(4.5);
      const garment = text(card, 'Soft blazer');
      if (!garment) throw new Error('garment');
      expect(contrastRatio(garment.fill, block.fill), c.id).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('the text on the backdrop reaches 4.5:1 at every hue, and the stamp on its own fill', () => {
    // The light mode's backdrop at its strongest (D67).
    for (let hue = 0; hue < 360; hue += 15) {
      const card = layoutCard(input(FRIENDS_0, { ground: [0.86, 0.05, hue] }), measure);
      const [ground] = card.draws;
      if (ground?.kind !== 'rect') throw new Error('ground');
      for (const t of texts(card).filter((x) => x.x < 760 && x.text !== 'Classic.')) {
        expect(
          contrastRatio(t.fill, ground.fill),
          `${t.text} at ${String(hue)}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
      const stamp = text(card, 'Classic.');
      const fill = rects(card).find((r) => r.rotate);
      if (!stamp || !fill) throw new Error('stamp');
      expect(contrastRatio(stamp.fill, fill.fill)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
