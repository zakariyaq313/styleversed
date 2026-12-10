/**
 * The rules written in a shape the enumerator tabulates (Rule.pairFold, a canon part's
 * everyPiece) must equal their direct definitions. These are the definitions as they stood before session 7b, kept here as the
 * reference: each takes the whole outfit at once.
 */
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { ColorId } from '../data/colors.ts';
import { COLORS } from '../data/colors.ts';
import { GARMENTS, coveredSlots } from '../data/garments.ts';
import { GATES } from './gates.ts';
import {
  TONAL_SPAN,
  chroma,
  clothing,
  deltaL,
  garmentPieces,
  hueDistance,
  isChromatic,
  isTonal,
  lightness,
  outfitLevel,
  sameHueFamily,
} from './metrics.ts';
import { resolve } from './resolve.ts';
import type { OutfitIds, PieceIds, Piece, ResolvedOutfit } from './resolve.ts';
import { hasRole, hasTag } from './rules.ts';
import type { EvalContext } from './rules.ts';
import {
  CANON,
  COMPLEMENTARY_DEG,
  INTENSITY_CLASH,
  INTENSITY_HARMONY,
  LAYER_SEPARATION,
  SCORE_TERMS,
  WEIGHTS as W,
} from './score.ts';

const isSuit = (o: ResolvedOutfit) => !!o.layer && o.layer.garment === o.bottom.garment;
const clothingGarments = (o: ResolvedOutfit) => garmentPieces(o).filter((p) => p !== o.footwear);
const isNeutral = (p: Piece) => hasRole(p, 'neutral');
const is = (p: Piece, ids: readonly ColorId[]) => ids.includes(p.color.id as ColorId);

function directTonal(o: ResolvedOutfit): boolean {
  const pieces = clothing(o);
  const oneFamily = pieces.every((p) => pieces.every((q) => sameHueFamily(p.color, q.color)));
  const ls = pieces.map((p) => lightness(p.color));
  return oneFamily && Math.max(...ls) - Math.min(...ls) >= TONAL_SPAN;
}

/** Rule id → the rule's value as defined directly (a gate: 1 when it fails). */
const DIRECT: Record<string, (o: ResolvedOutfit, ctx: EvalContext) => number> = {
  restraint: (o) => (clothing(o).some((p) => hasRole(p, 'accent')) ? 0 : W.restraint),
  'N10-intensity': (o) => {
    const coloured = clothingGarments(o).filter((p) => isChromatic(p.color));
    if (coloured.length < 2) return 0;
    const cs = coloured.map((p) => chroma(p.color));
    const spread = Math.max(...cs) - Math.min(...cs);
    if (spread <= INTENSITY_HARMONY) return W.intensityHarmony;
    return spread > INTENSITY_CLASH ? W.intensityClash : 0;
  },
  'R3-temperature': (o, ctx) => {
    if (!ctx.options?.temperatureMatched) return 0;
    const coloured = clothingGarments(o).filter((p) => isChromatic(p.color) && !isNeutral(p));
    const warm = coloured.some((p) => p.color.temperature === 'warm');
    const cool = coloured.some((p) => p.color.temperature === 'cool');
    return warm && cool ? W.temperature : 0;
  },
  'R6a-complementary': (o) => {
    const coloured = clothingGarments(o).filter((p) => isChromatic(p.color));
    for (const a of coloured) {
      for (const b of coloured) {
        if (
          a !== b &&
          !(isNeutral(a) && isNeutral(b)) &&
          hueDistance(a.color, b.color) >= COMPLEMENTARY_DEG
        ) {
          return W.complementary;
        }
      }
    }
    return 0;
  },
  'R12-layer-separation': (o) =>
    o.layer &&
    !isSuit(o) &&
    deltaL(o.layer.color, o.top.color) < LAYER_SEPARATION &&
    !directTonal(o)
      ? W.layerSeparation
      : 0,
  'R13-accent-layer': (o) =>
    o.layer &&
    hasRole(o.layer, 'accent') &&
    [o.top, o.bottom].some((p) => !isNeutral(p) && !hasRole(p, 'soft-accent'))
      ? W.accentLayer
      : 0,
  'three-accents': (o) =>
    Number(clothing(o).filter((p) => hasRole(p, 'accent') || hasRole(p, 'soft-accent')).length > 2),
  'canon:white-shirt-with-navy-or-grey-tailoring': (o) =>
    Number(
      ['dress-shirt', 'ocbd'].includes(o.top.garment.id) &&
        is(o.top, ['optic-white', 'light-blue']) &&
        clothingGarments(o).some(
          (p) => hasTag(p, 'tailored') && is(p, ['navy', 'light-grey', 'mid-grey', 'charcoal']),
        ),
    ),
  'canon:business-formal-template': (o, ctx) =>
    Number(
      outfitLevel(o, ctx.occasion).base === 5 &&
        isSuit(o) &&
        is(o.bottom, ['navy', 'charcoal', 'mid-grey']) &&
        o.top.garment.id === 'dress-shirt' &&
        is(o.top, ['optic-white', 'light-blue']) &&
        hasTag(o.footwear, 'smooth-leather') &&
        is(o.footwear, ['black', 'chocolate', 'espresso']),
    ),
};

/** The rule's value as the code now computes it, through its own evaluate. */
function current(id: string, o: ResolvedOutfit, ctx: EvalContext): number {
  if (id.startsWith('canon:')) {
    const pair = CANON.find((p) => `canon:${p.id}` === id);
    if (!pair) throw new Error(id);
    return Number(pair.holds(o, ctx));
  }
  const gate = GATES.find((g) => g.id === id);
  if (gate) return Number(!gate.evaluate(o, ctx).pass);
  const term = SCORE_TERMS.find((t) => t.id === id);
  if (!term) throw new Error(id);
  return term.evaluate(o, ctx).score;
}

// Every piece each slot can hold, in any library colour (a piece you own may be any, D31), plus
// suits.
const piecesFor = (slot: string): PieceIds[] =>
  GARMENTS.filter((g) => g.slot === slot).flatMap((g) => COLORS.map((c): PieceIds => [g.id, c.id]));
const LAYERS = piecesFor('layer');
const TOPS = piecesFor('top');
const BOTTOMS = piecesFor('bottom');
const SHOES = piecesFor('footwear');
const isSuitId = (id: string) => {
  const g = GARMENTS.find((x) => x.id === id);
  return !!g && coveredSlots(g).includes('bottom') && g.slot !== 'bottom';
};

const outfit = fc
  .record({
    layer: fc.option(fc.constantFrom(...LAYERS), { freq: 4 }),
    top: fc.constantFrom(...TOPS),
    bottom: fc.constantFrom(...BOTTOMS),
    footwear: fc.constantFrom(...SHOES),
  })
  .map(({ layer, top, bottom, footwear }): ResolvedOutfit => {
    const suit = !!layer && isSuitId(layer[0]);
    const ids: OutfitIds = { layer, top, bottom: suit ? null : bottom, footwear };
    return resolve(ids);
  });

const context = fc.record({
  occasion: fc.constantFrom(
    'lounge',
    'casual',
    'smart-casual',
    'business-casual',
    'business-formal',
    'any' as const,
  ),
  options: fc.record({
    shoeSchool: fc.constantFrom('continental' as const, 'english' as const),
    temperatureMatched: fc.boolean(),
  }),
});

describe('rules in tabulated shapes equal their direct definitions', () => {
  it.each(Object.keys(DIRECT))('%s', (id) => {
    const direct = DIRECT[id];
    if (!direct) throw new Error(id);
    fc.assert(
      fc.property(outfit, context, (o, ctx) => {
        expect(current(id, o, ctx), o.key).toBe(direct(o, ctx));
      }),
      { numRuns: 20_000 },
    );
  });

  it('the business-formal template holds for its uniform', () => {
    const o = resolve({
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      bottom: null,
      footwear: ['oxford', 'black'],
    });
    const ctx: EvalContext = { occasion: 'business-formal' };
    expect(current('canon:business-formal-template', o, ctx)).toBe(1);
    expect(DIRECT['canon:business-formal-template']?.(o, ctx)).toBe(1);
  });

  it('tonal', () => {
    fc.assert(
      fc.property(outfit, (o) => {
        expect(isTonal(o), o.key).toBe(directTonal(o));
      }),
      { numRuns: 20_000 },
    );
  });
});
