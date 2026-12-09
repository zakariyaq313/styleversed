import { describe, expect, it } from 'vitest';
import { resolve } from './resolve.ts';

describe('resolve', () => {
  it('turns ids into pieces and writes a canonical key', () => {
    const o = resolve({
      top: ['ocbd', 'optic-white'],
      bottom: ['chinos', 'khaki'],
      footwear: ['penny-loafer', 'cognac'],
    });
    expect(o.layer).toBeNull();
    expect(o.top.garment.id).toBe('ocbd');
    expect(o.bottom.color.id).toBe('khaki');
    expect(o.key).toBe(
      'layer:none~top:ocbd.optic-white~bottom:chinos.khaki~footwear:penny-loafer.cognac',
    );
  });

  it('lets a suit fill the bottom, and writes it once in the key', () => {
    const o = resolve({
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      footwear: ['oxford', 'black'],
    });
    expect(o.bottom.garment.id).toBe('suit');
    expect(o.bottom.slot).toBe('bottom');
    expect(o.bottom.color.id).toBe('navy');
    expect(o.key).toBe('layer:suit.navy~top:dress-shirt.optic-white~footwear:oxford.black');
  });

  it('accepts any library colour on a piece, because the user may own it (D31)', () => {
    const o = resolve({
      top: ['ocbd', 'mustard'],
      bottom: ['chinos', 'navy'],
      footwear: ['derby', 'black'],
    });
    expect(o.top.color.id).toBe('mustard');
  });

  it('rejects unknown ids, wrong slots, unknown colours and a missing bottom', () => {
    const shoes = ['derby', 'black'] as const;
    expect(() =>
      resolve({ top: ['cape', 'navy'], bottom: ['chinos', 'navy'], footwear: shoes }),
    ).toThrow(/cape/);
    expect(() =>
      resolve({ top: ['chinos', 'navy'], bottom: ['chinos', 'navy'], footwear: shoes }),
    ).toThrow(/slot/);
    expect(() =>
      resolve({ top: ['ocbd', 'chartreuse'], bottom: ['chinos', 'navy'], footwear: shoes }),
    ).toThrow(/chartreuse/);
    expect(() => resolve({ top: ['ocbd', 'navy'], footwear: shoes })).toThrow(/bottom/);
  });

  it('rejects a suit worn with separate trousers', () => {
    expect(() =>
      resolve({
        layer: ['suit', 'navy'],
        top: ['dress-shirt', 'optic-white'],
        bottom: ['chinos', 'stone'],
        footwear: ['oxford', 'black'],
      }),
    ).toThrow(/suit/);
  });

  it('accepts colours a garment only comes in for Custom use, so the check path can name them', () => {
    expect(
      resolve({
        layer: ['suit', 'black'],
        top: ['dress-shirt', 'optic-white'],
        footwear: ['oxford', 'black'],
      }).layer?.color.id,
    ).toBe('black');
  });
});
