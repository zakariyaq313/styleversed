import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { GARMENTS, pickerColors } from '../data/garments';
import { OCCASIONS, type Occasion } from '../data/occasions';
import { checkOutfit, LARGE_PENALTY } from './check';
import { pieceRange } from './metrics';
import { resolve, type OutfitIds, type PieceIds } from './resolve';
import type { EvalContext } from './rules';

const office: EvalContext = { occasion: 'business-casual' };
const ids = (
  layer: PieceIds | null,
  top: PieceIds,
  bottom: PieceIds | null,
  footwear: PieceIds,
): OutfitIds => ({ layer, top, bottom, footwear });
const TEE_KHAKI_BLACK = ids(
  null,
  ['crew-tee', 'optic-white'],
  ['chinos', 'khaki'],
  ['derby', 'black'],
);

describe('checkOutfit: the verdict', () => {
  it('finds nothing to fix in a sound outfit', () => {
    const v = checkOutfit(
      ids(
        ['unstructured-blazer', 'navy'],
        ['ocbd', 'optic-white'],
        ['wool-trousers', 'mid-grey'],
        ['penny-loafer', 'chocolate'],
      ),
      { occasion: 'smart-casual' },
    );
    expect(v).toEqual({ contrast: 'high', issues: [], points: [], fixes: [], together: null });
  });

  it('lists failing gates first, then large penalties, each with its tier and sources', () => {
    const v = checkOutfit(TEE_KHAKI_BLACK, office);
    expect(v.issues.map((i) => [i.ruleId, i.kind])).toEqual([
      ['outside-event', 'gate'],
      ['R10-black-with-country', 'penalty'],
    ]);
    expect(v.issues[1]).toMatchObject({
      school: 'one-school',
      source: 'One school: Ape to Gentleman, Gentleman’s Gazette, Flusser.',
    });
    for (const i of v.issues) expect(i.note.length).toBeGreaterThan(10);
  });

  it('agrees the verb with a garment named in the plural', () => {
    const v = checkOutfit(
      ids(['suit', 'navy'], ['dress-shirt', 'optic-white'], null, ['oxford', 'black']),
      { occasion: 'casual' },
    );
    expect(v.issues[0]?.note).toMatch(/^The navy suit is too dressy/);
    const shorts = checkOutfit(
      ids(null, ['ocbd', 'optic-white'], ['shorts', 'khaki'], ['penny-loafer', 'chocolate']),
      office,
    );
    expect(shorts.issues.find((i) => i.ruleId === 'outside-event')?.note).toBe(
      'The khaki shorts are too casual for business casual.',
    );
  });

  it('leaves out small penalties', () => {
    // Black shoes at smart casual cost 1 (shown); a rare colour costs 0.5 (not shown).
    const v = checkOutfit(
      ids(null, ['ocbd', 'optic-white'], ['chinos', 'khaki'], ['penny-loafer', 'black']),
      { occasion: 'smart-casual' },
    );
    expect(v.issues.map((i) => i.ruleId)).toEqual([
      'R10-black-with-country',
      'D10-black-shoes-at-smart-casual',
    ]);
    expect(LARGE_PENALTY).toBe(-1);
  });
});

describe('checkOutfit: fixes', () => {
  it('swaps a piece outside the event for the nearest garment that fits, keeping its colour', () => {
    const [fix] = checkOutfit(TEE_KHAKI_BLACK, office).fixes;
    expect(fix?.changes).toEqual([{ slot: 'top', ids: ['dress-shirt', 'optic-white'] }]);
  });

  it('puts black shoes with country colours in the first brown the shoe comes in', () => {
    const fixes = checkOutfit(TEE_KHAKI_BLACK, office).fixes;
    expect(fixes[1]?.changes).toEqual([{ slot: 'footwear', ids: ['derby', 'tobacco'] }]);
  });

  it('offers both changes together when there are two or more', () => {
    const fixes = checkOutfit(TEE_KHAKI_BLACK, office).fixes;
    expect(fixes).toHaveLength(3);
    expect(fixes[2]?.changes).toEqual([
      { slot: 'top', ids: ['dress-shirt', 'optic-white'] },
      { slot: 'footwear', ids: ['derby', 'tobacco'] },
    ]);
    expect(checkOutfit(fixes[2]?.outfit ?? TEE_KHAKI_BLACK, office).issues).toEqual([]);
  });

  it('makes both changes to one piece as one change when they meet in the same slot', () => {
    // Black Oxfords at home: too dressy, and black with country colours. The combined fix is
    // the replacement shoe in a brown, not two changes to the footwear.
    const v = checkOutfit(
      ids(null, ['ocbd', 'optic-white'], ['chinos', 'khaki'], ['oxford', 'black']),
      { occasion: 'lounge' },
    );
    expect(v.fixes.map((f) => f.resolves)).toEqual([
      ['outside-event'],
      ['R10-black-with-country'],
      ['outside-event', 'R10-black-with-country'],
    ]);
    const both = v.fixes[2];
    if (!both) throw new Error('no combined fix');
    expect(both.changes).toHaveLength(1);
    expect(both.changes[0]?.slot).toBe('footwear');
    const after = checkOutfit(both.outfit, { occasion: 'lounge' }).issues.map((i) => i.ruleId);
    expect(after).not.toContain('outside-event');
    expect(after).not.toContain('R10-black-with-country');
  });

  it('never changes a slot twice in one fix', () => {
    const occasions = Object.keys(OCCASIONS) as Occasion[];
    const piece = (slot: string) =>
      fc
        .constantFrom(...GARMENTS.filter((g) => g.slot === slot))
        .chain((g) => fc.constantFrom(...pickerColors(g)).map((c): PieceIds => [g.id, c]));
    fc.assert(
      fc.property(
        piece('top'),
        piece('bottom'),
        piece('footwear'),
        fc.constantFrom(...occasions),
        (top, bottom, footwear, occasion) => {
          for (const fix of checkOutfit(ids(null, top, bottom, footwear), { occasion }).fixes) {
            const slots = fix.changes.map((c) => c.slot);
            expect(new Set(slots).size).toBe(slots.length);
          }
        },
      ),
      { numRuns: 300 },
    );
  });

  it('falls back to the garment’s first usual colour when it isn’t sold in yours', () => {
    const v = checkOutfit(
      ids(null, ['crew-tee', 'black'], ['wool-trousers', 'charcoal'], ['oxford', 'black']),
      { occasion: 'business-formal' },
    );
    const top = v.fixes.find((f) => f.changes.some((c) => c.slot === 'top'));
    expect(top?.changes).toEqual([{ slot: 'top', ids: ['dress-shirt', 'optic-white'] }]);
  });

  it('only offers a fix that re-checks clean of what it fixes and adds nothing new', () => {
    const occasions = Object.keys(OCCASIONS) as Occasion[];
    const piece = (slot: string) =>
      fc
        .constantFrom(...GARMENTS.filter((g) => g.slot === slot))
        .chain((g) => fc.constantFrom(...pickerColors(g)).map((c): PieceIds => [g.id, c]));
    fc.assert(
      fc.property(
        fc.option(piece('layer'), { nil: null }),
        piece('top'),
        piece('bottom'),
        piece('footwear'),
        fc.constantFrom(...occasions),
        (layer, top, bottom, footwear, occasion) => {
          const outfit = ids(layer, top, layer?.[0] === 'suit' ? null : bottom, footwear);
          const ctx = { occasion };
          const before = new Set(checkOutfit(outfit, ctx).issues.map((i) => i.ruleId));
          for (const fix of checkOutfit(outfit, ctx).fixes) {
            const after = checkOutfit(fix.outfit, ctx).issues.map((i) => i.ruleId);
            for (const id of after) expect(before.has(id), `${id} is new`).toBe(true);
            for (const id of fix.resolves) {
              if (id === 'outside-event') {
                const window = OCCASIONS[occasion].window;
                const o = resolve(fix.outfit);
                for (const c of fix.changes) {
                  const p = o[c.slot];
                  if (!p) throw new Error('missing');
                  const r = pieceRange(p);
                  expect(r.max >= window[0] && r.min <= window[1]).toBe(true);
                }
              } else expect(after).not.toContain(id);
            }
          }
        },
      ),
      { numRuns: 400 },
    );
  });
});

describe('each point', () => {
  it('names the piece it is about, and says whether anything is left after it', () => {
    const { points, fixes, together } = checkOutfit(
      ids(
        null,
        ['crew-tee', 'optic-white'],
        ['sweatpants', 'mid-grey'],
        ['running-sneaker', 'optic-white'],
      ),
      { occasion: 'business-casual' },
    );
    expect(points.length).toBeGreaterThan(1);
    expect(fixes).toEqual([...points.map((p) => p.fix), together].filter((f) => f !== null));
    const said = { top: 'T-shirt', bottom: 'joggers', footwear: 'running shoe', layer: '-' };
    for (const { slot, note } of points) expect(note).toContain(said[slot]);
    for (const { outfit, clean } of fixes) {
      const left = checkOutfit(outfit, { occasion: 'business-casual' }).issues;
      expect(clean).toBe(left.length === 0);
    }
  });
});
