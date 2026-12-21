import { describe, expect, it } from 'vitest';
import type { Oklch } from '../color/convert';
import { COLORS } from '../data/colors';
import { GARMENTS, SLOTS } from '../data/garments';
import type { SlotRead } from '../engine/rules';
import { backdrop, clearance, CLEAR, inView, oppositeHue, type Piece } from './backdrop';
import { token } from './deriveTheme';

const OKLCH: ReadonlyMap<string, Oklch> = new Map(COLORS.map((c) => [c.id, c.oklch]));
const colour = (id: string): Oklch => {
  const c = OKLCH.get(id);
  if (!c) throw new Error(`No colour ${id}`);
  return c;
};
const area = (slot: SlotRead): number => SLOTS.find((s) => s.id === slot)?.areaWeight ?? 0;
const wear = (worn: Partial<Record<SlotRead, string>>): Piece[] =>
  (Object.entries(worn) as [SlotRead, string][]).map(([slot, id]) => ({
    slot,
    color: colour(id),
    area: area(slot),
  }));
const suit = (id: string, top: string, footwear: string) =>
  wear({ layer: id, top, bottom: id, footwear });

/** The colours the engine may suggest for a slot. */
const colours = (slot: SlotRead): string[] => [
  ...new Set<string>(
    GARMENTS.filter((g) => g.slot === slot).flatMap((g) => [...g.colors, ...(g.rareColors ?? [])]),
  ),
];

describe('the figure’s backdrop (D70)', () => {
  it('starts on the hue opposite the outfit’s, and stays there when everything is clear of it', () => {
    const outfit = suit('navy', 'optic-white', 'black');
    expect(backdrop(outfit, 'light', token)).toEqual(token([0.86, 0.055, oppositeHue(outfit)]));
    expect(backdrop(outfit, 'dark', token)).toEqual(token([0.8, 0.06, oppositeHue(outfit)]));
  });

  it('moves away from a light grey suit, which a pale backdrop would swallow', () => {
    const outfit = suit('light-grey', 'optic-white', 'tobacco');
    const pale = token([0.86, 0.055, oppositeHue(outfit)]);
    expect(clearance(pale, outfit)).toBeLessThan(CLEAR);
    for (const mode of ['light', 'dark'] as const) {
      expect(clearance(backdrop(outfit, mode, token), outfit)).toBeGreaterThanOrEqual(CLEAR);
    }
  });

  it('is coloured for a grey outfit too, so a grey piece never stands on grey', () => {
    const outfit = wear({ top: 'mid-grey', bottom: 'light-grey', footwear: 'black' });
    expect(backdrop(outfit, 'light', token)[1]).toBeGreaterThan(0.04);
  });

  it('leaves out a top under a jacket, which is only seen against the jacket', () => {
    expect(inView(suit('navy', 'optic-white', 'black')).map((p) => p.slot)).not.toContain('top');
    expect(inView(wear({ top: 'navy', bottom: 'stone' })).map((p) => p.slot)).toContain('top');
  });

  // One in 23 of every colouring the engine can suggest, in an order that doesn't favour a slot.
  it('keeps every piece in view clear of it: the shoes as much as the jacket', () => {
    const [bottoms, shoes, tops] = [colours('bottom'), colours('footwear'), colours('top')];
    let seen = 0;
    let short = 0;
    let worst = Infinity;
    const check = (outfit: Piece[]) => {
      if (++seen % 23 > 0) return;
      const clear = clearance(backdrop(outfit, seen % 2 ? 'light' : 'dark', token), outfit);
      worst = Math.min(worst, clear);
      if (clear < CLEAR - 0.001) short++;
    };
    for (const bottom of bottoms) {
      for (const footwear of shoes) {
        for (const top of tops) check(wear({ top, bottom, footwear }));
        for (const layer of colours('layer')) {
          check(wear({ layer, top: 'optic-white', bottom, footwear }));
        }
      }
    }
    // A few outfits hold pale, middling and dark pieces at once, so nothing is fully clear of all.
    expect(short / (seen / 23)).toBeLessThan(0.04);
    expect(worst).toBeGreaterThan(0.1);
  }, 30_000);
});
