import { describe, expect, it } from 'vitest';
import { GARMENTS, suggestedColors } from '../data/garments';
import { EVENTS } from '../data/occasions';
import { checkOutfit } from '../engine/check';
import type { OutfitIds, PieceIds } from '../engine/resolve';
import type { EvalContext } from '../engine/rules';
import { atOdds } from '../engine/odds';
import { objectionTitle } from './suggestion';
import { changeName, oddsView, verdictView, wearing } from './verdict';

const office: EvalContext = { occasion: 'business-casual', event: 'office' };
/** The outfit on the approved board (canvas KV7). */
const BOARD: OutfitIds = {
  layer: ['sport-coat', 'navy'],
  top: ['ocbd', 'light-blue'],
  bottom: ['chinos', 'olive'],
  footwear: ['derby', 'black'],
};
const view = (ids: OutfitIds, ctx: EvalContext) => verdictView(ids, checkOutfit(ids, ctx));

describe('the verdict’s words', () => {
  it('says what the approved board says', () => {
    const { rows, whole, lead, compare, all, title, stamp } = view(BOARD, office);
    expect(lead).toBe('Change the shoes and it works.');
    expect(rows.map((r) => [r.label, r.notes.length])).toEqual([
      ['Jacket', 0],
      ['Top', 0],
      ['Bottom', 0],
      ['Shoes', 1],
    ]);
    expect(rows[3]?.notes).toEqual([
      'Black leather reads business while olive reads country; brown shoes sit easier.',
    ]);
    expect(rows[3]?.offers.map((f) => f.label)).toEqual(['Put on tobacco']);
    expect(whole).toEqual([]);
    expect(title).toBe('One thing to look at.');
    expect(stamp).toBe('One thing.');
    expect(all).toBeNull();
    expect(compare && changeName(BOARD, compare)).toBe('tobacco');
    expect(compare && wearing(compare.outfit)).toEqual({
      ...BOARD,
      footwear: ['derby', 'tobacco'],
    });
  });

  it('has a name for a change that only takes the jacket off', () => {
    const fix = { changes: [], outfit: { ...BOARD, layer: null }, resolves: [], clean: true };
    expect(changeName(BOARD, fix)).toBe('no jacket');
  });

  it('puts each piece’s own sentence on it, and the rest apart', () => {
    const gym: OutfitIds = {
      layer: ['sport-coat', 'navy'],
      top: ['crew-tee', 'optic-white'],
      bottom: ['sweatpants', 'mid-grey'],
      footwear: ['running-sneaker', 'optic-white'],
    };
    const { rows, whole, lead } = view(gym, { occasion: 'business-formal', event: 'interview' });
    const notes = rows.flatMap((r) => r.notes);
    expect(notes).toEqual([
      'The optic white T-shirt is too casual for business formal.',
      'The mid grey joggers are too casual for business formal.',
      'The optic white running shoe is too casual for business formal.',
    ]);
    // No shoe near enough fits an interview from there, so the point has no change to offer.
    expect(rows[3]?.offers).toEqual([]);
    expect(rows[2]?.offers[0]?.label).toBe('Put on mid grey formal trousers');
    expect(whole.length).toBeGreaterThan(0);
    expect(lead).toBe('A small change helps, but doesn’t settle everything.');
  });

  it('says a missing jacket on the jacket’s row, and counts what it lists', () => {
    const shirt: OutfitIds = {
      layer: null,
      top: ['dress-shirt', 'burgundy'],
      bottom: ['wool-trousers', 'black'],
      footwear: ['leather-sneaker', 'black'],
    };
    const { rows, whole, title } = view(shirt, {
      occasion: 'business-formal',
      event: 'wedding',
      time: 'evening',
    });
    expect(rows[0]?.notes).toEqual([
      'Going without a jacket looks out of place as a wedding guest.',
    ]);
    expect(rows[3]?.notes).toHaveLength(1);
    expect(whole.map((i) => i.note)).toEqual([
      'It reads a little more casual than business formal.',
    ]);
    expect(title).toBe('Three things to look at.');
  });

  it('only promises that it works when checking again finds nothing', () => {
    const tees: OutfitIds = {
      layer: null,
      top: ['crew-tee', 'optic-white'],
      bottom: ['chinos', 'khaki'],
      footwear: ['derby', 'black'],
    };
    const { lead, all, compare } = view(tees, office);
    expect(all?.label).toBe('Make both changes');
    expect(lead).toBe('Change the T-shirt and shoes and it works.');
    expect(compare && checkOutfit(compare.outfit, office).issues).toEqual([]);
  });

  describe('when the outfit is wrong for the event', () => {
    const big = (ids: OutfitIds, ctx: EvalContext) => {
      const odds = atOdds(ids, ctx);
      if (!odds) throw new Error('Only details.');
      return oddsView(ids, ctx.event ?? '', checkOutfit(ids, ctx), odds);
    };
    const shorts: OutfitIds = {
      layer: null,
      top: ['crew-tee', 'navy'],
      bottom: ['shorts', 'khaki'],
      footwear: ['derby', 'black'],
    };

    it('says that and nothing smaller', () => {
      const v = big(shorts, { occasion: 'business-formal', event: 'client' });
      expect(v.title).toBe('Not for a client meeting.');
      expect(v.stamp).toBe('Too casual.');
      expect(v.lead).toBe('A T-shirt and shorts are too casual for a client meeting.');
      expect(v.rows.map((r) => r.notes)).toEqual([
        [],
        ['Too casual for a client meeting'],
        ['Too casual for a client meeting'],
        [],
      ]);
      expect(v.whole).toEqual([]);
      expect(v.all?.label).toBe('Make both changes');
      // With lace-ups it wouldn't do anywhere, so no other event is named.
      expect(v.events).toEqual([]);
      const sneakers = big(
        { ...shorts, footwear: ['canvas-sneaker', 'optic-white'] },
        { occasion: 'business-formal', event: 'client' },
      );
      expect(sneakers.events.length).toBeGreaterThan(0);
    });

    it('asks for the jacket too where the event expects one', () => {
      const v = big(shorts, { occasion: 'business-formal', event: 'wedding' });
      expect(v.rows[0]?.notes).toEqual([
        'Going without a jacket looks out of place as a wedding guest.',
      ]);
      // A suit is one change, and brings the trousers too.
      expect(v.all?.label).toBe('Make both changes');
      expect(v.all?.fix.outfit.layer?.[0]).toBe('suit');
    });

    it('offers a suit once, though it settles two pieces', () => {
      const v = big(
        { ...BOARD, layer: ['chore-jacket', 'olive'], bottom: ['jeans', 'mid-wash'] },
        { occasion: 'business-formal', event: 'wedding' },
      );
      expect(v.rows.flatMap((r) => r.offers)).toEqual([]);
      expect(v.all?.label).toMatch(/^(Put on .+ suit|Make both changes)$/);
    });

    it('changes only what it speaks of', () => {
      const sneakers: OutfitIds = { ...shorts, footwear: ['canvas-sneaker', 'optic-white'] };
      const v = big(sneakers, { occasion: 'business-formal', event: 'client' });
      expect(v.all?.label).toBe('Make all 3 changes');
      expect(v.compare?.outfit.layer).toBeNull();
    });

    it('offers one change on the piece it is about', () => {
      const v = big({ ...BOARD, top: ['crew-tee', 'navy'] }, office);
      expect(v.lead).toBe('A T-shirt is too casual for the office, whatever the colour.');
      expect(v.rows[1]?.offers[0]?.label).toMatch(/^Put on .+ shirt$/);
      expect(v.all).toBeNull();
    });
  });

  // Over every pair of garments and event, in the cases the review of this screen found.
  it('says every point once, about the right piece, with no empty or doubled offer', () => {
    const tops = GARMENTS.filter((g) => g.slot === 'top');
    const bottoms = GARMENTS.filter((g) => g.slot === 'bottom');
    const shoes = GARMENTS.filter((g) => g.slot === 'footwear');
    const first = (g: (typeof GARMENTS)[number]): PieceIds => [g.id, g.colors[0] ?? 'navy'];
    let joined = 0;
    for (const { id: event, occasion } of EVENTS) {
      tops.forEach((top, t) => {
        bottoms.forEach((bottom, b) => {
          const shoe = shoes[(t + b) % shoes.length] ?? shoes[0];
          if (!shoe) return;
          const black = suggestedColors(shoe).includes('black');
          const ids: OutfitIds = {
            layer: null,
            top: first(top),
            bottom: first(bottom),
            footwear: black ? [shoe.id, 'black'] : first(shoe),
          };
          const ctx: EvalContext = { occasion, event };
          const verdict = checkOutfit(ids, ctx);
          const { rows, whole, title } = verdictView(ids, verdict);
          const said = new Set([
            ...verdict.points.map((p) => p.ruleId),
            ...whole.map((i) => i.ruleId),
            ...verdict.issues.map((i) => i.ruleId).filter((id) => id === 'event-no-jacket'),
          ]);
          expect([...said].sort()).toEqual(
            [...new Set(verdict.issues.map((i) => i.ruleId))].sort(),
          );
          const notes = rows.flatMap((r) => r.notes);
          const things = notes.length + whole.length;
          expect(title).toBe(things > 0 ? objectionTitle(things) : null);
          expect(notes.every((n) => n.length > 10)).toBe(true);
          expect(new Set(notes).size).toBe(notes.length);
          for (const { notes: about, offers } of rows) {
            const labels = offers.map((f) => f.label);
            expect(new Set(labels).size).toBe(labels.length);
            if (offers.length > 0) expect(about.length).toBeGreaterThan(0);
            if (about.length > 1 && offers[0]?.fix === verdict.together) joined++;
          }
        });
      });
    }
    // Shoes wrong in two ways are settled by one change.
    expect(joined).toBeGreaterThan(0);
  });
});
