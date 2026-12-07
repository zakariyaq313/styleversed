/**
 * Data integrity for the two given data files (CLAUDE.md §11, "Data tests").
 * The in-gamut check arrives with src/color/gamut.ts (roadmap session 3).
 */
import { describe, expect, it } from 'vitest';
import { COLORS, COLOR_BY_ID, DARK_ACCENTS } from './colors.ts';
import { GARMENTS, SLOTS, VETOES, WHITELIST } from './garments.ts';

const slotIds = new Set(SLOTS.map((s) => s.id));
const garmentIds = new Set(GARMENTS.map((g) => g.id));
const garmentTags = new Set(GARMENTS.flatMap((g) => g.tags));

describe('colour library', () => {
  it('has unique ids', () => {
    expect(new Set(COLORS.map((c) => c.id)).size).toBe(COLORS.length);
  });

  it('keeps OKLCH components in range', () => {
    for (const { id, oklch } of COLORS) {
      const [l, c, h] = oklch;
      expect.soft(l, id).toBeGreaterThanOrEqual(0);
      expect.soft(l, id).toBeLessThanOrEqual(1);
      expect.soft(c, id).toBeGreaterThanOrEqual(0);
      expect.soft(h, id).toBeGreaterThanOrEqual(0);
      expect.soft(h, id).toBeLessThan(360);
    }
  });

  it('lists only real colours as dark accents, and each has the accent role', () => {
    for (const id of DARK_ACCENTS) {
      const color = COLOR_BY_ID.get(id);
      expect(color, id).toBeDefined();
      expect(color?.roles, id).toContain('accent');
    }
  });
});

describe('garment taxonomy', () => {
  it('has unique garment ids and unique slot ids', () => {
    expect(garmentIds.size).toBe(GARMENTS.length);
    expect(slotIds.size).toBe(SLOTS.length);
  });

  it.each(GARMENTS.map((g) => [g.id, g] as const))('%s is well formed', (_id, garment) => {
    expect(slotIds.has(garment.slot)).toBe(true);
    expect(garment.formality.min).toBeLessThanOrEqual(garment.formality.max);
    expect(garment.colors.length).toBeGreaterThanOrEqual(3);
    expect(new Set(garment.colors).size).toBe(garment.colors.length);

    for (const colorId of garment.colors) {
      const color = COLOR_BY_ID.get(colorId);
      expect.soft(color, `${garment.id} → ${colorId}`).toBeDefined();
      if (color && garment.allowedRoles) {
        const allowed = garment.allowedRoles;
        expect
          .soft(
            color.roles.some((r) => allowed.includes(r)),
            `${garment.id} → ${colorId} lacks an allowed role`,
          )
          .toBe(true);
      }
    }
  });

  it('gives every required slot at least one v1 garment', () => {
    for (const slot of SLOTS.filter((s) => s.required)) {
      expect(
        GARMENTS.some((g) => g.slot === slot.id && g.tier === 'v1'),
        slot.id,
      ).toBe(true);
    }
  });
});

describe('vetoes and whitelist', () => {
  // Tags that only stretch garments will carry (athletic shorts, lounge pieces).
  const FUTURE_TAGS = new Set(['athletic', 'formality-1']);

  it('reference only known garments or tags', () => {
    for (const rule of [...VETOES, ...WHITELIST]) {
      for (const ref of rule.all) {
        const known = ref.startsWith('#')
          ? garmentTags.has(ref.slice(1)) || FUTURE_TAGS.has(ref.slice(1))
          : garmentIds.has(ref);
        expect.soft(known, `${rule.id} → ${ref}`).toBe(true);
      }
    }
  });
});
