import { describe, expect, it } from 'vitest';
import { GARMENTS, suggestedColors } from '../data/garments';
import { EVENTS } from '../data/occasions';
import { checkOutfit } from '../engine/check';
import type { OutfitIds, PieceIds } from '../engine/resolve';
import type { EvalContext } from '../engine/rules';
import { changeName, verdictView, withFix } from './verdict';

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
    const { rows, others, lead, compare, all } = view(BOARD, office);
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
    expect(others).toEqual([]);
    expect(all).toBeNull();
    expect(compare && changeName(BOARD, compare)).toBe('tobacco');
    expect(compare && withFix({ footwear: BOARD.footwear }, compare)).toEqual({
      footwear: ['derby', 'tobacco'],
    });
  });

  it('puts each piece’s own sentence on it, and the rest apart', () => {
    const gym: OutfitIds = {
      layer: ['sport-coat', 'navy'],
      top: ['crew-tee', 'optic-white'],
      bottom: ['sweatpants', 'mid-grey'],
      footwear: ['running-sneaker', 'optic-white'],
    };
    const { rows, others, lead } = view(gym, { occasion: 'business-formal', event: 'interview' });
    const notes = rows.flatMap((r) => r.notes);
    expect(notes).toEqual([
      'The optic white T-shirt is too casual for business formal.',
      'The mid grey joggers are too casual for business formal.',
      'The optic white running shoe is too casual for business formal.',
    ]);
    // No shoe near enough fits an interview from there, so the point has no change to offer.
    expect(rows[3]?.offers).toEqual([]);
    expect(rows[2]?.offers[0]?.label).toBe('Put on mid grey formal trousers');
    expect(others.length).toBeGreaterThan(0);
    expect(lead).toBe('A small change helps, but doesn’t settle everything.');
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
          const { rows, others } = verdictView(ids, verdict);
          const said = new Set([
            ...verdict.points.map((p) => p.ruleId),
            ...others.map((i) => i.ruleId),
          ]);
          expect([...said].sort()).toEqual(
            [...new Set(verdict.issues.map((i) => i.ruleId))].sort(),
          );
          const notes = rows.flatMap((r) => r.notes);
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
