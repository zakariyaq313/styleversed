/**
 * Data integrity for the colour library and the garment taxonomy (CLAUDE.md, "Data tests").
 */
import { describe, expect, it } from 'vitest';
import { hexToSrgb, oklchToSrgb, srgbToHex } from '../color/convert.ts';
import { inSrgbGamut } from '../color/gamut.ts';
import { COLORS, COLOR_BY_ID, DARK_ACCENTS, SHOPPER_FAMILIES, resolveColorName } from './colors.ts';
import type { ColorId, FabricColor } from './colors.ts';
import {
  GARMENTS,
  SLOTS,
  VETOES,
  WHITELIST,
  coveredSlots,
  pickerColors,
  suggestedColors,
} from './garments.ts';
import type { Formality } from './garments.ts';

/** Widened so array methods accept any role, not just the literal roles of one colour. */
const LIBRARY: readonly FabricColor[] = COLORS;
const slotIds = new Set(SLOTS.map((s) => s.id));
const garmentIds = new Set(GARMENTS.map((g) => g.id));
const garmentTags = new Set(GARMENTS.flatMap((g) => g.tags));

describe('colour library', () => {
  it('has 50 colours, each in one shopper family (D23, D24, D27)', () => {
    expect(COLORS).toHaveLength(50);
    for (const { id, shopperFamily } of LIBRARY) {
      expect.soft(SHOPPER_FAMILIES, id).toContain(shopperFamily);
    }
  });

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

  it('folds the US spelling "gray" to "grey"', () => {
    expect(resolveColorName('Light Gray')).toBe('light-grey');
    expect(resolveColorName('dark gray')).toBe('charcoal');
    expect(resolveColorName('gray')).toBe('mid-grey');
  });

  it('knows the retail names from the audit (D25, D27)', () => {
    expect(resolveColorName('mid blue')).toBe('mid-blue');
    expect(resolveColorName('medium wash')).toBe('mid-wash');
    expect(resolveColorName('Bordeaux')).toBe('burgundy');
    expect(resolveColorName('cognac')).toBe('saddle'); // renamed (D57); old links still open
    expect(resolveColorName('mahogany')).toBe('chocolate');
    expect(resolveColorName('navy blue')).toBe('navy');
    expect(resolveColorName('off white')).toBe('cream');
  });

  it('knows the shop names the design’s search uses, when they mean the same colour (D33)', () => {
    const shop: Record<string, string> = {
      bone: 'ecru',
      oat: 'stone',
      rose: 'dusty-pink',
      blush: 'pale-pink',
      indigo: 'indigo-rinse',
      'army green': 'olive',
      cinnamon: 'rust',
      gold: 'ochre',
      graphite: 'charcoal',
      ash: 'light-grey',
      silver: 'light-grey',
      jet: 'black',
      snow: 'optic-white',
      pearl: 'cream',
    };
    for (const [word, id] of Object.entries(shop))
      expect.soft(resolveColorName(word), word).toBe(id);
    // Brights the audit deferred (D26) are not quietly renamed to a different colour
    for (const word of ['royal blue', 'mint', 'emerald']) {
      expect.soft(resolveColorName(word), word).toBeUndefined();
    }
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
    const all: ColorId[] = [...garment.colors, ...rare];
    expect(new Set(all).size, 'colour lists overlap or repeat').toBe(all.length);
    for (const colorId of garment.pickOnlyColors ?? []) {
      expect.soft(all, `${garment.id} pick-only → ${colorId} isn't sold`).toContain(colorId);
      expect
        .soft(garment.peakColors ?? [], `${garment.id} pick-only → ${colorId} is a peak colour`)
        .not.toContain(colorId);
    }
    expect(garment.name, 'plain name').toMatch(/^[A-Z]/);
    expect(garment.name.length, 'plain name fits the design’s field').toBeLessThanOrEqual(21);
    expect(garment.term, 'precise term').toMatch(/^[A-Z]/);
    expect(garment.plural, 'plural for sentences').toMatch(/s$/);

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

  it('names the two formal lace-ups as a pair (owner, 2026-12-10)', () => {
    expect(GARMENTS.find((g) => g.id === 'oxford')?.name).toBe('Closed formal lace-up');
    expect(GARMENTS.find((g) => g.id === 'derby')?.name).toBe('Open formal lace-up');
  });

  it('gives every garment in a confusable group a how-to-tell line (D28)', () => {
    const groups = [
      ['dress-shirt', 'ocbd'],
      ['oxford', 'derby'],
      ['penny-loafer', 'suede-loafer'],
      ['chelsea-boot', 'suede-chelsea', 'chukka'],
      ['suit', 'sport-coat', 'unstructured-blazer'],
      ['chinos', 'wool-trousers', 'linen-trousers'],
      ['leather-sneaker', 'canvas-sneaker', 'running-sneaker'],
    ];
    for (const id of groups.flat()) {
      expect.soft(GARMENTS.find((g) => g.id === id)?.tell, id).toMatch(/\.$/);
    }
  });

  it('offers every sold colour in the picker but never suggests a pick-only one (D17)', () => {
    for (const garment of GARMENTS) {
      const sold = [...garment.colors, ...(garment.rareColors ?? [])];
      expect(pickerColors(garment)).toEqual(sold);
      const suggested = suggestedColors(garment);
      for (const colorId of sold) {
        const pickOnly = (garment.pickOnlyColors ?? []).includes(colorId);
        expect.soft(suggested.includes(colorId), `${garment.id} → ${colorId}`).toBe(!pickOnly);
      }
    }
  });

  it('can represent the owner’s burgundy formal shirt (D18)', () => {
    const shirt = GARMENTS.find((g) => g.id === 'dress-shirt');
    expect(shirt && suggestedColors(shirt)).toContain('burgundy');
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
