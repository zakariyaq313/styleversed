import { describe, expect, it } from 'vitest';
import { resolve } from '../../engine/resolve';
import { figureAsk, figureLabel, figureRects, FIGURE_RATIO } from './figure';

const blazer = resolve({
  layer: ['unstructured-blazer', 'navy'],
  top: ['ocbd', 'optic-white'],
  bottom: ['wool-trousers', 'mid-grey'],
  footwear: ['penny-loafer', 'tobacco'],
});
const tee = resolve({
  top: ['crew-tee', 'optic-white'],
  bottom: ['jeans', 'indigo-rinse'],
  footwear: ['canvas-sneaker', 'optic-white'],
});
const suit = resolve({
  layer: ['suit', 'navy'],
  top: ['dress-shirt', 'optic-white'],
  footwear: ['oxford', 'black'],
});

describe('the outfit figure', () => {
  it('draws the twelve shapes of the design, at 240 by 400', () => {
    expect(FIGURE_RATIO).toBe(240 / 400);
    expect(figureRects(blazer, {}, null)).toHaveLength(12);
  });

  it('leaves the layer out when there is none', () => {
    const rects = figureRects(tee, {}, null);
    expect(rects).toHaveLength(8);
    expect(rects.some((r) => r.slot === 'layer')).toBe(false);
  });

  it('draws a suit’s jacket and trousers in the same colour', () => {
    const rects = figureRects(suit, {}, null);
    const fills = new Set(
      rects.filter((r) => r.slot !== 'top' && r.slot !== 'footwear').map((r) => r.fill),
    );
    expect(fills.size).toBe(1);
  });

  it('shows your own colour exactly, in place of the colour it is judged as', () => {
    const rects = figureRects(tee, { top: [0.45, 0.15, 25] }, null);
    expect(rects.find((r) => r.slot === 'top')?.fill).toBe('oklch(0.45 0.15 25)');
  });

  it('outlines a block that would vanish into the panel behind it', () => {
    const lightPanel = [0.915, 0.004, 260] as const;
    const rects = figureRects(tee, {}, lightPanel);
    // Optic white on a light panel is under 3:1, so the top and the sneakers are outlined.
    expect(rects.find((r) => r.slot === 'top')?.guard).toMatch(/^oklch/);
    expect(rects.find((r) => r.slot === 'bottom')?.guard).toBeNull();
  });

  it('is named by its pieces, a suit once, so colour is never the only cue', () => {
    expect(figureLabel(blazer, {})).toBe(
      'Outfit: Soft blazer, Navy; Casual shirt, Optic White; Formal trousers, Mid Grey; Leather loafer, Tobacco',
    );
    expect(figureLabel(suit, {})).toBe(
      'Outfit: Suit, Navy; Formal shirt, Optic White; Closed formal lace-up, Black',
    );
    expect(figureLabel(tee, { top: [0.45, 0.15, 25] })).toMatch(
      /^Outfit: T-shirt, your own colour;/,
    );
  });
});

describe('the photo figure’s request', () => {
  const panel = [0.255, 0.004, 260] as const;

  it('asks for each piece’s garment and its library colour, on the panel', () => {
    expect(figureAsk(blazer, {}, panel)).toEqual({
      garments: {
        layer: 'unstructured-blazer',
        top: 'ocbd',
        bottom: 'wool-trousers',
        footwear: 'penny-loafer',
      },
      colors: {
        layer: blazer.layer?.color.oklch,
        top: blazer.top.color.oklch,
        bottom: blazer.bottom.color.oklch,
        footwear: blazer.footwear.color.oklch,
      },
      panel,
    });
  });

  it('has no jacket when there is none', () => {
    const ask = figureAsk(tee, {}, panel);
    expect(ask.garments.layer).toBeNull();
    expect(ask.colors.layer).toBeNull();
  });

  it('shows your own colour exactly (D32)', () => {
    const deepRed = [0.4, 0.14, 25] as const;
    expect(figureAsk(tee, { top: deepRed }, panel).colors.top).toEqual(deepRed);
  });

  it('dresses a suit as the layer, in one colour', () => {
    const ask = figureAsk(suit, {}, panel);
    expect(ask.garments.layer).toBe('suit');
    expect(ask.colors.layer).toEqual(ask.colors.bottom);
  });
});
