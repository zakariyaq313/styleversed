/**
 * Data integrity for the colour library and the garment taxonomy (CLAUDE.md, "Data tests").
 */
import { describe, expect, it } from 'vitest';
import { hexToSrgb, oklchToSrgb, srgbToHex } from '../color/convert.ts';
import { inSrgbGamut } from '../color/gamut.ts';
import { COLORS, COLOR_BY_ID, DARK_ACCENTS, resolveColorName } from './colors.ts';
import type { ColorId, FabricColor } from './colors.ts';
import { GARMENTS, SLOTS, VETOES, WHITELIST, coveredSlots, pickerColors } from './garments.ts';
import type { Formality } from './garments.ts';

/** Widened so array methods accept any role, not just the literal roles of one colour. */
const LIBRARY: readonly FabricColor[] = COLORS;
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

  it.each(COLORS.map((c) => [c.id, c] as const))('%s is displayable in sRGB', (_id, color) => {
    expect(inSrgbGamut(color.oklch, 1e-4)).toBe(true);
  });

  it.each(COLORS.map((c) => [c.id, c] as const))(
    '%s has a hex that matches its OKLCH',
    (_id, color) => {
      // The app renders from oklch; hex is documentation, so allow 1/255 of rounding per channel.
      const fromOklch = hexToSrgb(srgbToHex(oklchToSrgb(color.oklch)));
      const stored = hexToSrgb(color.hex);
      for (let i = 0; i < 3; i++) {
        expect(
          Math.abs((fromOklch[i] ?? 0) - (stored[i] ?? 0)),
          `${color.hex} vs ${srgbToHex(oklchToSrgb(color.oklch))}`,
        ).toBeLessThanOrEqual(1 / 255 + 1e-9);
      }
    },
  );

  it('gives every colour a role the engine can place', () => {
    const placeable = new Set(['neutral', 'accent', 'soft-accent', 'leather', 'suede']);
    for (const { id, roles } of LIBRARY) {
      expect
        .soft(
          roles.some((r) => placeable.has(r)),
          id,
        )
        .toBe(true);
    }
  });

  it('never makes a colour both a neutral and an accent', () => {
    for (const { id, roles } of LIBRARY) {
      const isNeutral = roles.includes('neutral');
      const isAccent = roles.includes('accent') || roles.includes('soft-accent');
      expect.soft(isNeutral && isAccent, id).toBe(false);
    }
  });

  it('lists only real colours as dark accents, and each has the accent role', () => {
    for (const id of DARK_ACCENTS) {
      const color = COLOR_BY_ID.get(id);
      expect(color, id).toBeDefined();
      expect(color?.roles, id).toContain('accent');
    }
  });

  it('keeps aliases unique and never reuses an id or a display name', () => {
    const names = new Set(COLORS.flatMap((c) => [c.id, c.name.toLowerCase()]));
    const aliases = COLORS.flatMap((c) => c.aliases);
    expect(new Set(aliases).size).toBe(aliases.length);
    for (const alias of aliases) {
      expect.soft(alias, alias).toBe(alias.toLowerCase());
      expect.soft(names.has(alias), alias).toBe(false);
    }
  });
});

describe('resolveColorName', () => {
  it('finds a colour by id, display name or alias, ignoring case and spacing', () => {
    expect(resolveColorName('navy')).toBe('navy');
    expect(resolveColorName('Light Blue')).toBe('light-blue');
    expect(resolveColorName('  French blue ')).toBe('cornflower');
    expect(resolveColorName('beige')).toBe('sand');
  });

  it('maps the retired ids to their replacements (D13)', () => {
    expect(resolveColorName('ink')).toBe('navy');
    expect(resolveColorName('heather-grey')).toBe('light-grey');
    expect(resolveColorName('oxford-blue')).toBe('light-blue');
  });

  it('returns undefined for unknown names', () => {
    expect(resolveColorName('chartreuse')).toBeUndefined();
    expect(resolveColorName('')).toBeUndefined();
  });
});

describe('garment taxonomy', () => {
  it('has unique garment ids and unique slot ids', () => {
    expect(garmentIds.size).toBe(GARMENTS.length);
    expect(slotIds.size).toBe(SLOTS.length);
  });

  it.each(GARMENTS.map((g) => [g.id, g] as const))('%s is well formed', (_id, garment) => {
    expect(slotIds.has(garment.slot)).toBe(true);
    for (const slot of coveredSlots(garment)) expect.soft(slotIds.has(slot), slot).toBe(true);
    expect(coveredSlots(garment)).toContain(garment.slot);
    expect(garment.formality.min).toBeLessThanOrEqual(garment.formality.max);
    expect(garment.colors.length).toBeGreaterThanOrEqual(3);

    const rare = garment.rareColors ?? [];
    const customOnly = garment.customOnlyColors ?? [];
    const all: ColorId[] = [...garment.colors, ...rare, ...customOnly];
    expect(new Set(all).size, 'colour lists overlap or repeat').toBe(all.length);

    for (const colorId of all) {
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

    const guided = new Set(pickerColors(garment));
    for (const colorId of garment.peakColors ?? []) {
      expect.soft(guided.has(colorId), `${garment.id} peak → ${colorId}`).toBe(true);
    }
  });

  it('keeps Custom-only colours out of the picker and suggestions', () => {
    for (const garment of GARMENTS) {
      const guided = pickerColors(garment);
      for (const colorId of garment.customOnlyColors ?? []) {
        expect.soft(guided, `${garment.id} → ${colorId}`).not.toContain(colorId);
      }
    }
  });

  it('covers every formality level in every slot, so no occasion has a gap', () => {
    const levels: Formality[] = [1, 2, 3, 4, 5];
    for (const slot of SLOTS) {
      for (const level of levels) {
        const found = GARMENTS.some(
          (g) =>
            coveredSlots(g).includes(slot.id) &&
            g.formality.min <= level &&
            g.formality.max >= level,
        );
        expect.soft(found, `${slot.id} @ ${String(level)}`).toBe(true);
      }
    }
  });
});

describe('vetoes and whitelist', () => {
  it('reference only known garments or tags', () => {
    for (const rule of [...VETOES, ...WHITELIST]) {
      for (const ref of rule.all) {
        const known = ref.startsWith('#') ? garmentTags.has(ref.slice(1)) : garmentIds.has(ref);
        expect.soft(known, `${rule.id} → ${ref}`).toBe(true);
      }
    }
  });

  it('have unique ids', () => {
    const ids = [...VETOES, ...WHITELIST].map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
