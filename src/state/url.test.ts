import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { ColorId } from '../data/colors';
import { GARMENTS, pickerColors } from '../data/garments';
import type { OutfitIds, PieceIds } from '../engine/resolve';
import { readOutfit, readPieces, writeOutfit, writePieces } from './url';

const outfit: OutfitIds = {
  layer: null,
  top: ['dress-shirt', 'coral'],
  bottom: ['wool-trousers', 'light-grey'],
  footwear: ['derby', 'chocolate'],
};
const TEXT =
  'layer:none~top:dress-shirt.coral~bottom:wool-trousers.light-grey~footwear:derby.chocolate';

const pieceOf = (slot: string) =>
  fc
    .constantFrom(...GARMENTS.filter((g) => g.slot === slot))
    .chain((g) => fc.constantFrom(...pickerColors(g)).map((c): [string, ColorId] => [g.id, c]));

describe('an outfit in a link', () => {
  it('says so when there is no jacket, and writes a suit once', () => {
    expect(writeOutfit(outfit)).toBe(TEXT);
    const suit: OutfitIds = { ...outfit, layer: ['suit', 'navy'], bottom: null };
    expect(writeOutfit(suit)).toBe(
      'layer:suit.navy~top:dress-shirt.coral~footwear:derby.chocolate',
    );
    expect(readOutfit(writeOutfit(suit))).toEqual(suit);
  });

  it('opens a colour that has been renamed since', () => {
    expect(readOutfit(TEXT.replace('light-grey', 'heather-grey'))).toEqual(outfit);
  });

  it('reads back every outfit it writes', () => {
    fc.assert(
      fc.property(
        fc.option(pieceOf('layer'), { nil: null }),
        pieceOf('top'),
        pieceOf('bottom'),
        pieceOf('footwear'),
        (layer, top, bottom, footwear) => {
          const ids = { layer, top, bottom: layer?.[0] === 'suit' ? null : bottom, footwear };
          expect(readOutfit(writeOutfit(ids))).toEqual(ids);
        },
      ),
    );
  });

  it.each([
    ['an unknown garment', TEXT.replace('dress-shirt', 'toga')],
    ['a garment in the wrong slot', TEXT.replace('dress-shirt.coral', 'chinos.stone')],
    ['an unknown colour', TEXT.replace('coral', 'plaid')],
    ['a colour missing', TEXT.replace('.coral', '')],
    ['a slot missing', TEXT.replace('~bottom:wool-trousers.light-grey', '')],
    ['a slot twice', `${TEXT}~top:polo.navy`],
    ['nothing said about a jacket', TEXT.replace('layer:none~', '')],
    ['a jacket and none', `${TEXT}~layer:suit.navy`],
    ['no jacket, twice', `${TEXT}~layer:none`],
    ['a suit with its own bottom', TEXT.replace('layer:none', 'layer:suit.navy')],
    ['nothing', ''],
  ])('refuses %s', (_name, text) => {
    expect(readOutfit(text)).toBeNull();
  });

  it('never throws on garbage', () => {
    fc.assert(
      fc.property(fc.string(), (text) => {
        expect(() => [readOutfit(text), readPieces(text)]).not.toThrow();
      }),
    );
  });
});

describe('some pieces in a link', () => {
  it('reads back any pieces it writes', () => {
    const slots = {
      layer: pieceOf('layer'),
      top: pieceOf('top'),
      bottom: pieceOf('bottom'),
      footwear: pieceOf('footwear'),
    };
    fc.assert(
      fc.property(fc.record(slots, { requiredKeys: [] }), (pieces) => {
        if (pieces.layer?.[0] === 'suit') delete pieces.bottom;
        fc.pre(Object.keys(pieces).length > 0);
        expect(readPieces(writePieces(pieces))).toEqual(pieces);
      }),
    );
  });

  it('refuses a suit with other trousers, a piece without a colour, and "none"', () => {
    for (const bad of ['layer:suit.navy~bottom:chinos.stone', 'top:ocbd', 'layer:none'])
      expect(readPieces(bad), bad).toBeNull();
    expect(readPieces('top:ocbd.navy')).toEqual({ top: ['ocbd', 'navy'] satisfies PieceIds });
  });
});
