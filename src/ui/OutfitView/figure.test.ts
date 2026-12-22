import { describe, expect, it } from 'vitest';
import { resolve } from '../../engine/resolve';
import { figureAsk, figureLabel } from './figure';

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
  it('is named by its pieces in a sentence, a suit once, so colour is never the only cue', () => {
    expect(figureLabel(blazer)).toBe(
      'Navy soft blazer, optic white casual shirt, mid grey formal trousers and tobacco leather loafers',
    );
    expect(figureLabel(tee)).toBe(
      'Optic white T-shirt, indigo rinse jeans and optic white canvas sneakers',
    );
    expect(figureLabel(suit)).toBe(
      'Navy suit, optic white formal shirt and black closed formal lace-ups',
    );
  });
});

describe('the photo figure’s request', () => {
  it('asks for each piece’s garment and its library colour', () => {
    expect(figureAsk(blazer)).toEqual({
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
    });
  });

  it('has no jacket when there is none', () => {
    const ask = figureAsk(tee);
    expect(ask.garments.layer).toBeNull();
    expect(ask.colors.layer).toBeNull();
  });

  it('dresses a suit as the layer, in one colour', () => {
    const ask = figureAsk(suit);
    expect(ask.garments.layer).toBe('suit');
    expect(ask.colors.layer).toEqual(ask.colors.bottom);
  });
});
