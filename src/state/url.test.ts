import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import type { ColorId } from '../data/colors';
import { GARMENTS, pickerColors } from '../data/garments';
import { EVENTS } from '../data/occasions';
import { DEFAULT_STYLE_OPTIONS } from '../engine/rules';
import { INITIAL_ANSWERS, type Answers } from './answers';
import { decodeUrl, encodeUrl, type Shared } from './url';

const find: Shared = {
  answers: {
    step: 'results',
    path: 'find',
    event: 'office',
    pieces: { top: { garmentId: 'dress-shirt', color: { kind: 'library', id: 'coral' } } },
    jacket: false,
  },
  stage: {
    layer: null,
    top: ['dress-shirt', 'coral'],
    bottom: ['wool-trousers', 'sand'],
    footwear: ['derby', 'chocolate'],
  },
  options: { shoeSchool: 'continental', temperatureMatched: false },
};

describe('encodeUrl', () => {
  it('writes the outfit on stage and what the user chose (CLAUDE.md §10)', () => {
    expect(encodeUrl(find)).toBe(
      '?v=1&pa=f&ev=office&o=layer:none~top:dress-shirt.coral~bottom:wool-trousers.sand~footwear:derby.chocolate&p=0c&sh=c',
    );
  });

  it('writes a suit once, on the layer, and Temperature-matched only when on', () => {
    const suit: Shared = {
      answers: {
        step: 'results',
        path: 'find',
        event: 'client',
        pieces: { layer: { garmentId: 'suit', color: null } },
        jacket: true,
      },
      stage: {
        layer: ['suit', 'navy'],
        top: ['dress-shirt', 'optic-white'],
        bottom: null,
        footwear: ['oxford', 'black'],
      },
      options: { shoeSchool: 'english', temperatureMatched: true },
    };
    expect(encodeUrl(suit)).toBe(
      '?v=1&pa=f&ev=client&o=layer:suit.navy~top:dress-shirt.optic-white~footwear:oxford.black&p=01&sh=e&tm=1',
    );
  });

  it('writes an own colour after its paired-as id', () => {
    const own: Shared = {
      ...find,
      answers: {
        ...find.answers,
        pieces: {
          top: {
            garmentId: 'ocbd',
            color: { kind: 'custom', oklch: [0.379, 0.098, 4.5], pairedAs: 'burgundy' },
          },
        },
      },
      stage: { ...find.stage, top: ['ocbd', 'burgundy'] } as Shared['stage'],
    };
    expect(encodeUrl(own)).toMatch(/~top:ocbd\.burgundy\.[0-9a-f]{6}~/);
  });

  it('describes a step without an outfit', () => {
    expect(
      encodeUrl({
        answers: { ...INITIAL_ANSWERS, step: 'event', path: 'check' },
        stage: null,
        options: DEFAULT_STYLE_OPTIONS,
      }),
    ).toBe('?v=1&pa=c&sh=c');
  });
});

describe('decodeUrl', () => {
  it('reads back what it wrote', () => {
    expect(decodeUrl(encodeUrl(find))).toEqual({ ok: true, shared: find });
  });

  it('reopens a link without an outfit on the step it describes', () => {
    const at = (search: string) => decodeUrl(search).shared.answers;
    expect(at('?v=1')).toMatchObject({ step: 'path', path: null });
    expect(at('?v=1&pa=c')).toMatchObject({ step: 'event', path: 'check' });
    expect(at('?v=1&pa=f&ev=dinner')).toMatchObject({
      step: 'pieces',
      path: 'find',
      event: 'dinner',
    });
    expect(at('?v=1&pa=w&ev=dinner')).toMatchObject({
      step: 'event',
      path: 'whole',
      event: 'dinner',
    });
  });

  it('opens retired colour ids by their new names', () => {
    const old = encodeUrl(find).replace('wool-trousers.sand', 'wool-trousers.heather-grey');
    const d = decodeUrl(old);
    expect(d.ok).toBe(true);
    expect(d.shared.stage?.bottom).toEqual(['wool-trousers', 'light-grey']);
  });

  it('keeps an own colour to the nearest sRGB step, and links stay stable', () => {
    const url =
      '?v=1&pa=f&ev=dinner&o=layer:none~top:ocbd.burgundy.6b2337~bottom:chinos.stone~footwear:chukka.chocolate&p=0c&sh=c';
    const d = decodeUrl(url);
    expect(d.ok).toBe(true);
    const top = d.shared.answers.pieces.top;
    expect(top?.color).toMatchObject({ kind: 'custom', pairedAs: 'burgundy' });
    expect(encodeUrl(d.shared)).toBe(url);
  });

  it.each([
    ['another version', '?v=2&pa=f'],
    ['an unknown path', '?v=1&pa=x'],
    ['an unknown event', '?v=1&pa=f&ev=gala'],
    [
      'an unknown garment',
      '?v=1&pa=f&ev=dinner&o=layer:none~top:toga.coral~bottom:chinos.stone~footwear:derby.black&p=0c',
    ],
    [
      'a garment in the wrong slot',
      '?v=1&pa=f&ev=dinner&o=layer:none~top:chinos.stone~bottom:chinos.stone~footwear:derby.black&p=0c',
    ],
    [
      'an unknown colour',
      '?v=1&pa=f&ev=dinner&o=layer:none~top:ocbd.plaid~bottom:chinos.stone~footwear:derby.black&p=0c',
    ],
    ['a missing slot', '?v=1&pa=f&ev=dinner&o=layer:none~top:ocbd.coral~footwear:derby.black&p=0c'],
    [
      'a suit with its own bottom',
      '?v=1&pa=f&ev=client&o=layer:suit.navy~top:dress-shirt.optic-white~bottom:wool-trousers.navy~footwear:oxford.black&p=01',
    ],
    [
      'a find link with nothing chosen',
      '?v=1&pa=f&ev=dinner&o=layer:none~top:ocbd.coral~bottom:chinos.stone~footwear:derby.black&p=00',
    ],
    [
      'a colour chosen without its garment',
      '?v=1&pa=f&ev=dinner&o=layer:none~top:ocbd.coral~bottom:chinos.stone~footwear:derby.black&p=08',
    ],
    [
      'a check link with a piece not chosen',
      '?v=1&pa=c&ev=dinner&o=layer:none~top:ocbd.coral~bottom:chinos.stone~footwear:derby.black&p=0c',
    ],
    [
      'a bad colour code',
      '?v=1&pa=f&ev=dinner&o=layer:none~top:ocbd.burgundy.zz2337~bottom:chinos.stone~footwear:derby.black&p=0c',
    ],
    [
      'an outfit without an event',
      '?v=1&pa=f&o=layer:none~top:ocbd.coral~bottom:chinos.stone~footwear:derby.black&p=0c',
    ],
  ])('falls back to the start, never crashing, on %s', (_name, search) => {
    const d = decodeUrl(search);
    expect(d.ok).toBe(false);
    expect(d.shared).toEqual({
      answers: INITIAL_ANSWERS,
      stage: null,
      options: DEFAULT_STYLE_OPTIONS,
    });
  });

  it('treats an empty query as a fresh start, not an error', () => {
    expect(decodeUrl('')).toEqual({
      ok: true,
      shared: { answers: INITIAL_ANSWERS, stage: null, options: DEFAULT_STYLE_OPTIONS },
    });
  });

  it('keeps any own colour code exactly through a round trip', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 0xffffff }), (n) => {
        const hex = n.toString(16).padStart(6, '0');
        const url = `?v=1&pa=f&ev=dinner&o=layer:none~top:ocbd.burgundy.${hex}~bottom:chinos.stone~footwear:chukka.chocolate&p=0c&sh=c`;
        expect(encodeUrl(decodeUrl(url).shared)).toBe(url);
      }),
      { numRuns: 20_000 },
    );
  });

  it('never throws on garbage', () => {
    fc.assert(
      fc.property(fc.string(), fc.string(), (a, b) => {
        expect(() => decodeUrl(`?v=1&pa=f&ev=dinner&o=${a}&p=${b}`)).not.toThrow();
        expect(() => decodeUrl(a + b)).not.toThrow();
      }),
    );
  });
});

describe('round trip', () => {
  const pieceOf = (slot: string) =>
    fc
      .constantFrom(...GARMENTS.filter((g) => g.slot === slot))
      .chain((g) => fc.constantFrom(...pickerColors(g)).map((c): [string, ColorId] => [g.id, c]));
  it('decodes every encoded find link to the same answers, outfit and options', () => {
    fc.assert(
      fc.property(
        fc.option(pieceOf('layer'), { nil: null }),
        pieceOf('top'),
        pieceOf('bottom'),
        pieceOf('footwear'),
        fc.constantFrom(...EVENTS.map((e) => e.id)),
        fc.integer({ min: 1, max: 0xff }),
        fc.boolean(),
        (layer, top, bottom, footwear, event, bits, english) => {
          const suit = layer?.[0] === 'suit';
          const stage = { layer, top, bottom: suit ? null : bottom, footwear };
          const pieces: Answers['pieces'] = {};
          (['layer', 'top', 'bottom', 'footwear'] as const).forEach((slot, i) => {
            const p = stage[slot];
            if (!p || !(bits & (1 << (2 * i)))) return;
            pieces[slot] = {
              garmentId: p[0],
              color: bits & (1 << (2 * i + 1)) ? { kind: 'library', id: p[1] } : null,
            };
          });
          fc.pre(Object.keys(pieces).length > 0);
          const shared: Shared = {
            answers: { step: 'results', path: 'find', event, pieces, jacket: !!pieces.layer },
            stage,
            options: { shoeSchool: english ? 'english' : 'continental', temperatureMatched: false },
          };
          expect(decodeUrl(encodeUrl(shared))).toEqual({ ok: true, shared });
        },
      ),
    );
  });
});
