/**
 * The contrast invariant (CLAUDE.md §8.2, §9): whatever the outfit, in both modes, every text role
 * reaches 4.5:1 and every control and garment block 3:1 on the grounds it sits on, measured with the
 * exact maths on the values the browser is given.
 */
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../color/contrast';
import type { Oklch } from '../color/convert';
import { toSrgbGamut } from '../color/gamut';
import { COLORS } from '../data/colors';
import { GOOD } from '../engine/golden.fixtures';
import { resolve } from '../engine/resolve';
import type { SlotRead } from '../engine/rules';
import { ROLES } from './roles';
import { deriveTheme, themeItems, type ColorMode, type Theme, type ThemeItem } from './deriveTheme';

const MODES: readonly ColorMode[] = ['light', 'dark'];
const LIBRARY: readonly Oklch[] = COLORS.map((c) => c.oklch);

/** Every failure of the invariant for one theme, as readable lines (empty when it holds). */
function breaches(theme: Theme, items: readonly ThemeItem[]): string[] {
  const out: string[] = [];
  const tokens = theme.tokens as unknown as Record<string, Oklch>;
  const get = (name: string): Oklch => {
    const t = tokens[name];
    if (!t) throw new Error(`no ${name}`);
    return t;
  };
  for (const role of ROLES) {
    if (!role.against) continue;
    for (const ground of role.against.tokens) {
      const r = contrastRatio(get(role.token), get(ground));
      if (r < role.against.floor) out.push(`${role.token} on ${ground}: ${r.toFixed(2)}`);
    }
  }
  const page = [get('surface'), get('surface-raised')];
  const ring = [get('focus-inner'), get('focus-outer')];
  for (const ground of page) {
    if (Math.max(...ring.map((t) => contrastRatio(t, ground))) < 4.5)
      out.push('focus ring on page');
  }
  for (const { slot, color } of items) {
    const outline = theme.outlines[slot];
    const stands = (ground: Oklch, line: Oklch | null | undefined) =>
      contrastRatio(color, ground) >= 3 || (line != null && contrastRatio(line, ground) >= 3);
    if (!stands(get('panel'), outline?.panel)) out.push(`${slot} block on panel`);
    for (const ground of page) {
      if (!stands(ground, outline?.page)) out.push(`${slot} block on page`);
    }
    // SC 2.4.11: the ring shows against a focused garment block too.
    if (Math.max(...ring.map((t) => contrastRatio(t, color))) < 3)
      out.push(`focus ring on ${slot}`);
  }
  return out;
}

function expectHolds(items: readonly ThemeItem[]) {
  for (const mode of MODES) {
    const found = breaches(deriveTheme(items, mode), items);
    expect(found, `${mode}: ${JSON.stringify(items)}`).toEqual([]);
  }
}

const SLOTS: readonly SlotRead[] = ['layer', 'top', 'bottom', 'footwear'];

describe('the contrast invariant', () => {
  it('holds before any piece is chosen', () => {
    expectHolds([]);
  });

  it('holds for every library colour alone, in every slot', () => {
    for (const color of LIBRARY) for (const slot of SLOTS) expectHolds([{ slot, color }]);
  });

  it('holds for every pair of library colours as a top and a bottom', { timeout: 60_000 }, () => {
    for (const top of LIBRARY) {
      for (const bottom of LIBRARY) {
        expectHolds([
          { slot: 'top', color: top },
          { slot: 'bottom', color: bottom },
        ]);
      }
    }
  });

  it('holds for every golden outfit', () => {
    for (const f of GOOD) expectHolds(themeItems(resolve(f.ids)));
  });

  it('holds for any whole outfit of library colours, suits included', { timeout: 60_000 }, () => {
    const library = fc.constantFrom(...LIBRARY);
    fc.assert(
      fc.property(
        fc.option(library, { nil: null }),
        library,
        library,
        library,
        fc.boolean(),
        (layer, top, bottom, footwear, suit) => {
          const items: ThemeItem[] = [];
          if (layer) items.push({ slot: 'layer', color: layer });
          items.push({ slot: 'top', color: top });
          items.push({ slot: 'bottom', color: suit && layer ? layer : bottom });
          items.push({ slot: 'footwear', color: footwear });
          expectHolds(items);
        },
      ),
      { numRuns: 400 },
    );
  });

  it(
    'holds for any mix of library colours and the visitor’s own (D31, D32)',
    { timeout: 60_000 },
    () => {
      const own = fc
        .tuple(
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 0.37, noNaN: true }),
          fc.double({ min: 0, max: 359.9, noNaN: true }),
        )
        .map((c): Oklch => toSrgbGamut(c));
      const any = fc.oneof(fc.constantFrom(...LIBRARY), own);
      fc.assert(
        fc.property(
          fc.option(any, { nil: null }),
          any,
          any,
          any,
          (layer, top, bottom, footwear) => {
            const items: ThemeItem[] = [];
            if (layer) items.push({ slot: 'layer', color: layer });
            items.push(
              { slot: 'top', color: top },
              { slot: 'bottom', color: bottom },
              { slot: 'footwear', color: footwear },
            );
            expectHolds(items);
          },
        ),
        { numRuns: 400 },
      );
    },
  );
});
