import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../color/contrast';
import type { Oklch } from '../color/convert';
import { COLORS } from '../data/colors';
import { EVENTS } from '../data/occasions';
import { GARMENTS } from '../data/garments';
import { resolve, type OutfitIds } from '../engine/resolve';
import { deriveTheme, themeItems } from '../theme/deriveTheme';
import {
  CARD,
  cardNumber,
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

const DRINKS_0: OutfitIds = {
  layer: ['unstructured-blazer', 'olive'],
  top: ['ocbd', 'light-blue'],
  bottom: ['wool-trousers', 'mid-grey'],
  footwear: ['penny-loafer', 'espresso'],
};
const DRINKS_5: OutfitIds = {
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
    event: 'drinks',
    level: 3,
    classic: true,
    theme: deriveTheme(themeItems(outfit), 'light'),
    ...over,
  };
}

const texts = (c: CardLayout) =>
  c.draws.filter((d): d is Extract<Draw, { kind: 'text' }> => d.kind === 'text');
const rects = (c: CardLayout) =>
  c.draws.filter((d): d is Extract<Draw, { kind: 'rect' }> => d.kind === 'rect');
const text = (c: CardLayout, s: string) => texts(c).find((t) => t.text === s);
const close = (a: Oklch, b: Oklch) => {
  expect(a[0]).toBeCloseTo(b[0], 3);
  expect(a[1]).toBeCloseTo(b[1], 3);
  expect(a[2]).toBeCloseTo(b[2], 0);
};

describe('cardNumber', () => {
  it('is FNV-1a of the outfit key, mod 10000, four digits', () => {
    expect(cardNumber(resolve(DRINKS_0).key)).toBe('2421');
    expect(cardNumber(resolve(DRINKS_5).key)).toBe('0795');
    expect(
      cardNumber(
        'layer:sport-coat.tobacco~top:ocbd.light-blue~bottom:wool-trousers.mid-grey~footwear:penny-loafer.espresso',
      ),
    ).toBe('5508');
    expect(
      cardNumber(
        'layer:sport-coat.navy~top:ocbd.light-blue~bottom:wool-trousers.mid-grey~footwear:suede-loafer.snuff',
      ),
    ).toBe('7585');
  });
});

describe('layoutCard: the approved card (OC11)', () => {
  const card = layoutCard(input(DRINKS_0), measure);

  it('is 1080 × 1512 on a tint of the outfit hue', () => {
    expect([card.width, card.height]).toEqual([CARD.width, CARD.height]);
    const [ground] = card.draws;
    expect(ground).toMatchObject({ kind: 'rect', x: 0, y: 0, w: 1080, h: 1512 });
    if (ground?.kind === 'rect') close(ground.fill, [0.905, 0.012, input(DRINKS_0).theme.hue]);
  });

  it('a near-neutral outfit gets a near-neutral tint', () => {
    const [ground] = layoutCard(input(DRINKS_5), measure).draws;
    if (ground?.kind !== 'rect') throw new Error('No ground');
    expect(ground.fill[1]).toBeLessThan(0.006);
  });

  it('names the outfit on two lines, the brand and link above, the event and level below', () => {
    expect(text(card, 'Balanced')?.style).toMatchObject({ font: 'display', size: 108 });
    expect(text(card, 'Neutrals')?.style.size).toBe(108);
    expect(text(card, 'StyleVersed')?.style.font).toBe('display');
    expect(text(card, '[your domain]/c/2421')).toBeTruthy();
    expect(card.link).toBe('[your domain]/c/2421');
    expect(text(card, 'For drinks with friends')?.style.weight).toBe(700);
    expect(text(card, 'Easy contrast · Smart casual')).toBeTruthy();
    const y = (s: string) => text(card, s)?.y ?? NaN;
    expect(y('StyleVersed')).toBeLessThan(y('Balanced'));
    expect(y('Balanced')).toBeLessThan(y('Neutrals'));
    expect(y('Neutrals')).toBeLessThan(y('For drinks with friends'));
    expect(y('For drinks with friends')).toBeLessThan(y('Easy contrast · Smart casual'));
  });

  it('stands him in the middle of the left column, 1070 tall, 44 from the bottom', () => {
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

  it('stamps a classic', () => {
    expect(text(card, 'Classic.')).toBeTruthy();
    expect(
      text(layoutCard(input(DRINKS_0, { classic: false }), measure), 'Classic.'),
    ).toBeUndefined();
  });

  it('describes itself for screen readers', () => {
    expect(card.alt).toBe(
      'Balanced Neutrals, for drinks with friends: olive soft blazer, light blue casual shirt, mid grey formal trousers, espresso leather loafers.',
    );
  });

  it('is the same every time', () => {
    expect(layoutCard(input(DRINKS_0), measure)).toEqual(card);
  });
});

describe('layoutCard: other outfits', () => {
  it('without a jacket, three blocks share the column', () => {
    const blocks = rects(layoutCard(input(DRINKS_5), measure)).filter((r) => r.x === 760);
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
    const card = layoutCard(input(DRINKS_0, { event: 'none' }), measure);
    expect(texts(card).some((t) => t.text.startsWith('For '))).toBe(false);
    expect(card.alt.startsWith('Balanced Neutrals: olive')).toBe(true);
  });

  it('shows your own colour exactly, by the name given', () => {
    const own: Oklch = [0.42, 0.12, 20];
    const card = layoutCard(
      input(DRINKS_0, { own: { top: { oklch: own, name: 'Your colour' } } }),
      measure,
    );
    const blocks = rects(card).filter((r) => r.x === 760);
    expect(blocks[1]?.fill).toEqual(own);
    expect(text(card, 'Your colour')).toBeTruthy();
  });
});

/** Every text inside its box and the card; nothing over the figure's head. */
function expectFits(card: CardLayout, m: Measure) {
  const fig = card.draws.find((d) => d.kind === 'figure');
  for (const t of texts(card)) {
    const w = m(t.text, t.style);
    expect(w, t.text).toBeLessThanOrEqual(t.maxWidth + 1e-6);
    const left = t.align === 'right' ? t.x - w : t.x;
    expect(left, t.text).toBeGreaterThanOrEqual(0);
    expect(left + w, t.text).toBeLessThanOrEqual(CARD.width);
    expect(t.y, t.text).toBeLessThanOrEqual(CARD.height);
    // The title block ends above his head (the block texts sit in the right column).
    if (fig?.kind === 'figure' && t.x < 760 && t.text !== 'Classic.')
      expect(t.y, t.text).toBeLessThan(fig.y);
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
            input(DRINKS_0, { name, event: event.id, effect: 'A crisp light-dark split' }),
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
      ...DRINKS_0,
      top: [top.id, top.colors[0] ?? 'navy'],
      footwear: [shoe.id, shoe.colors[0] ?? 'black'],
    });
    const card = layoutCard(
      { ...input(DRINKS_0), outfit, own: { layer: { oklch: colour.oklch, name: colour.name } } },
      m,
    );
    expectFits(card, m);
  });
});

describe('layoutCard: contrast', () => {
  it('every block colour in the library carries its text at 4.5:1', () => {
    for (const c of COLORS) {
      const card = layoutCard(
        input(DRINKS_0, { own: { layer: { oklch: c.oklch, name: c.name } } }),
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

  it('the text on the tint reaches 4.5:1 at every hue, and the stamp on its own fill', () => {
    for (let hue = 0; hue < 360; hue += 15) {
      const base = input(DRINKS_0);
      const card = layoutCard({ ...base, theme: { ...base.theme, hue } }, measure);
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
