/**
 * Score terms and canon: how outfits that pass every gate are ranked (docs/styling-rules.md,
 * "Ranking"). Each term records its rule id and a one-sentence note, so the explanation and the
 * check verdict can cite it. Pure; no React.
 */
import type { ColorId } from '../data/colors';
import { DARK_ACCENTS } from '../data/colors';
import { WHITELIST, coveredSlots, pickerColors, suggestedColors } from '../data/garments';
import { EVENT_BY_ID, OCCASIONS } from '../data/occasions';
import { isPluralName, lowerName } from '../data/wording';
import type { Lean } from '../data/eventLeans';
import { accentsAt, coloursLayers } from '../data/eventColours';
import { colourLeanOf, expectsJacket, leanOf, seasonOf } from './events';
import { seasonColour, weatherLean, weatherOf } from './weather';
import { BROWN_SHOES } from './gates';
import { belongs, approachFit, approachOf, hasPalette, lookColour, lookLean } from './looks';
import {
  chroma,
  colorDistance,
  contrastBand,
  deltaL,
  garmentPieces,
  hueDistance,
  isChromatic,
  isRare,
  lightness,
  outfitLevel,
  sameHueFamily,
  tonalBits,
  tonalFromBits,
} from './metrics';
import type { Piece, ResolvedOutfit } from './resolve';
import {
  ALL_SLOTS,
  capital,
  foldPairs,
  hasRole,
  hasTag,
  matches,
  meetsEveryPiece,
  optionsOf,
  pieceName as name,
  refSlots,
} from './rules';
import type {
  ClothingPair,
  EvalContext,
  EveryPiece,
  PairFold,
  Read,
  Rule,
  RuleResult,
  School,
} from './rules';

/**
 * Weights (styling-rules.md, "Weights"). Tuned on 2026-12-09 against the golden fixtures and the
 * ranking tests; change one only with those tests.
 */
export const WEIGHTS = {
  canonPair: 4,
  canonCap: 8,
  rarePerPiece: -0.5,
  pickOnly: -2,
  restraint: 1,
  intensityHarmony: 1,
  intensityClash: -2,
  occasionPerStep: -2,
  accentOnLargest: -3,
  softBlur: -2,
  temperature: -2,
  complementary: -2,
  lighterShoePer005: -1,
  oxbloodWithBlack: -1,
  blackWithCountry: -3,
  oxbloodWithLightGrey: -1,
  oxbloodWithNavy: 1,
  lightBrownAtBusiness: -1,
  layerSeparation: -2,
  shirtLighter: -2,
  oddJacketMatch: -4,
  accentLayer: -2,
  darkOverLight: 0.5,
  greyOddTrouser: 1,
  secondOddTrouser: 0.5,
  englishBrown: -2,
  continentalNavyBlack: -0.5,
  contested: -2,
  blackAtSmartCasual: -1,
  suitAtFour: -1,
  // What the event leans towards (D41); a suit counts twice, for the jacket and the trousers.
  leads: 3,
  leansIn: 1,
  leansOut: -2,
  neverThere: -4,
  // How welcome the one accent is at the event (D59); restraint above already favours none.
  accentUnwelcome: -2,
  accentEncouraged: 1,
  accentLeads: 2,
  // The visitor's look and colour approach (D60); a suit counts twice for the look.
  lookWears: 2,
  lookAvoids: -2,
  lookColour: 1,
  lookAvoidsColour: -2,
  notNeutral: -4,
  earthy: 3,
  pop: 3,
  // The weather (D61); a suit counts twice.
  suitsWeather: 2,
  weatherSoft: -1,
  weatherStrong: -4,
  seasonStrong: 1,
  seasonModerate: 0.5,
} as const;

/**
 * Good golden fixtures score above this; the score-based bad ones below it. It sits in the gap
 * between the weakest good fixture (G7, +0.17) and the strongest bad one (B3, −3.5), so neither
 * side passes by a hair.
 */
export const GOOD_THRESHOLD = -1.5;

// Thresholds (heuristic; each is checked against named pairs in styling-rules.md).
const SOFT_BLUR_DE = 0.08; // R2
export const INTENSITY_HARMONY = 0.07; // N10
export const INTENSITY_CLASH = 0.1; // N10
export const COMPLEMENTARY_DEG = 150; // R6a: hue 150–210° apart
const SHOE_ALLOWANCE = 0.13; // R8
const SHOE_STEP = 0.05; // R8: one penalty step per 0.05 past the allowance
export const LAYER_SEPARATION = 0.12; // R12
const SHIRT_LIGHTER = 0.2; // N1
const ODD_JACKET_SAME_FAMILY = 0.2; // N3

const GREYS: readonly ColorId[] = ['light-grey', 'mid-grey', 'charcoal'];
const DARK_BROWNS: readonly ColorId[] = ['chocolate', 'espresso'];
const COUNTRY: readonly ColorId[] = ['khaki', 'stone', 'sand', 'olive', 'moss']; // R10
const LIGHT_BROWNS: readonly ColorId[] = ['tan', 'snuff', 'saddle']; // R7 order: lightest browns
const LIGHT_SNEAKERS: readonly ColorId[] = ['optic-white', 'ecru', 'light-grey']; // R8 exemption

const is = (p: Piece | null | undefined, ids: readonly ColorId[]): boolean =>
  !!p && ids.includes(p.color.id as ColorId);
const isSuit = (o: ResolvedOutfit): boolean => !!o.layer && o.layer.garment === o.bottom.garment;
/** A tailored jacket that isn't half of a suit. */
const oddJacket = (o: ResolvedOutfit): Piece | null =>
  o.layer && hasTag(o.layer, 'tailored-jacket') && !isSuit(o) ? o.layer : null;
/**
 * Rules that name trousers mean trousers: shorts and joggers are bottoms, not trousers
 * (owner decision 2026-12-13). A suit's bottom half counts.
 */
const NOT_TROUSERS: readonly string[] = ['shorts', 'sweatpants'];
const trousers = (p: Piece): boolean => !NOT_TROUSERS.includes(p.garment.id);
const dressShoe = (o: ResolvedOutfit, ids: readonly ColorId[]): boolean =>
  hasTag(o.footwear, 'dress-shoe') && is(o.footwear, ids);
/** Each clothing garment once (a suit once). */
const clothingGarments = (o: ResolvedOutfit): Piece[] =>
  garmentPieces(o).filter((p) => p !== o.footwear);
const isNeutral = (p: Piece): boolean => hasRole(p, 'neutral');
const list = (xs: readonly string[]): string =>
  xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1) ?? ''}` : (xs[0] ?? '');

interface Facts {
  ctx: EvalContext;
  /** The outfit's base level (gates and level conditions read it). */
  level: number;
  /** The level after the colour nudge (the occasion term reads it). */
  nudged: number;
}

// ---------- Canon ----------

interface CanonDef {
  id: string;
  /** Completes "Classic pairing: …". */
  label: string;
  /** What `test` looks at (see Rule.reads). */
  reads: readonly Read[];
  allOf?: readonly (readonly string[])[];
  pairFold?: PairFold;
  everyPiece?: EveryPiece;
  test(o: ResolvedOutfit, f: Facts): boolean;
  /** The pieces that make the pair, once `test` passes. Omitted: every piece in `reads`. */
  pieces?(o: ResolvedOutfit, ctx: EvalContext): readonly (Piece | null)[];
}

/** A canon pair over the three clothing slots, defined by its pair fold. */
function foldCanon(def: Omit<CanonDef, 'reads' | 'test' | 'pairFold'>, fold: PairFold): CanonDef {
  return {
    ...def,
    reads: ['layer', 'top', 'bottom'],
    pairFold: fold,
    test: (o, { ctx }) => fold.value(foldPairs(fold, o, ctx), ctx) === 1,
  };
}

/** A canon pair defined by a condition on every piece and the level. */
function everyPieceCanon(
  def: Omit<CanonDef, 'reads' | 'test' | 'everyPiece'>,
  everyPiece: EveryPiece,
): CanonDef {
  return {
    ...def,
    reads: ['layer', 'top', 'bottom', 'footwear', 'level'],
    everyPiece,
    test: (o, { ctx, level }) => meetsEveryPiece(everyPiece, o, level, ctx),
  };
}

/** A canon pair of the pieces in `reads`: it counts only where they belong (D41). */
function pairCanon(def: CanonDef): CanonDef {
  const slots = ALL_SLOTS.filter((slot) => def.reads.includes(slot));
  return {
    ...def,
    test: (o, f) => def.test(o, f) && slots.every((slot) => belongs(o[slot], f.ctx)),
  };
}

const WHITE_SHIRT_TOPS: readonly string[] = ['dress-shirt', 'ocbd'];
const isWhiteShirt = (p: Piece): boolean =>
  WHITE_SHIRT_TOPS.includes(p.garment.id) && is(p, ['optic-white', 'light-blue']);
const isNavyOrGreyTailoring = (p: Piece, ctx: EvalContext): boolean =>
  hasTag(p, 'tailored') && is(p, ['navy', ...GREYS]) && belongs(p, ctx);

export interface CanonPair extends CanonDef {
  holds(o: ResolvedOutfit, ctx: EvalContext): boolean;
  pieces(o: ResolvedOutfit, ctx: EvalContext): readonly Piece[];
}

const CANON_DEFS: readonly CanonDef[] = [
  pairCanon({
    id: 'navy-jacket-with-grey-trousers',
    label: 'a navy jacket with grey trousers',
    reads: ['layer', 'bottom'],
    test: (o) => is(oddJacket(o), ['navy']) && trousers(o.bottom) && is(o.bottom, GREYS),
  }),
  // The shirt is in two pairs (with the layer, with the bottom); either can bring the tailoring.
  foldCanon(
    {
      id: 'white-shirt-with-navy-or-grey-tailoring',
      label: 'a white or light-blue shirt with navy or grey tailoring',
      pieces: (o, ctx) => [
        o.top,
        ...[o.layer, o.bottom].filter((p) => p && isNavyOrGreyTailoring(p, ctx)),
      ],
    },
    {
      width: 1,
      bits: (pair, a, b, ctx) => {
        if (pair === 'layer-bottom') return 0;
        const top = pair === 'layer-top' ? b : a;
        const other = pair === 'layer-top' ? a : b;
        if (!top || !isWhiteShirt(top) || !belongs(top, ctx)) return 0;
        return Number(
          isNavyOrGreyTailoring(top, ctx) || (!!other && isNavyOrGreyTailoring(other, ctx)),
        );
      },
      value: (bits) => bits,
    },
  ),
  pairCanon({
    id: 'navy-with-black-or-dark-brown-shoes',
    label: 'navy with dark shoes',
    reads: ['bottom', 'footwear', 'level'],
    test: (o, { ctx, level }) =>
      is(o.bottom, ['navy']) &&
      (dressShoe(o, DARK_BROWNS) ||
        (dressShoe(o, ['black']) && (level === 5 || optionsOf(ctx).shoeSchool === 'english'))),
  }),
  pairCanon({
    id: 'grey-with-brown-shoes',
    label: 'grey with mid or dark brown shoes',
    reads: ['bottom', 'footwear'],
    test: (o) =>
      is(o.bottom, ['light-grey', 'mid-grey']) && dressShoe(o, ['tobacco', ...DARK_BROWNS]),
  }),
  pairCanon({
    id: 'charcoal-with-black-shoes',
    label: 'charcoal with black shoes',
    reads: ['bottom', 'footwear'],
    test: (o) => is(o.bottom, ['charcoal']) && dressShoe(o, ['black']),
  }),
  pairCanon({
    id: 'light-trousers-with-mid-brown-shoes',
    label: 'light trousers with tan or mid-brown shoes',
    reads: ['bottom', 'footwear'],
    test: (o) =>
      trousers(o.bottom) &&
      is(o.bottom, ['khaki', 'stone', 'sand']) &&
      dressShoe(o, ['tan', 'saddle', 'tobacco']),
  }),
  pairCanon({
    id: 'dark-jeans-with-loafers-or-white-sneakers',
    label: 'dark jeans with dark loafers or white leather sneakers',
    reads: ['bottom', 'footwear'],
    test: (o) =>
      o.bottom.garment.id === 'jeans' &&
      is(o.bottom, ['indigo-rinse', 'dark-wash']) &&
      ((hasTag(o.footwear, 'slip-on') && is(o.footwear, [...DARK_BROWNS, 'oxblood'])) ||
        (o.footwear.garment.id === 'leather-sneaker' && is(o.footwear, ['optic-white']))),
  }),
  // Every piece has its own condition (a suit's bottom half carries the suit's colour).
  everyPieceCanon(
    { id: 'business-formal-template', label: 'the business-formal uniform' },
    {
      level: 5,
      pieces: {
        layer: (p, ctx) => !!p && coveredSlots(p.garment).includes('bottom') && belongs(p, ctx),
        top: (p, ctx) =>
          !!p &&
          p.garment.id === 'dress-shirt' &&
          is(p, ['optic-white', 'light-blue']) &&
          belongs(p, ctx),
        bottom: (p) => !!p && is(p, ['navy', 'charcoal', 'mid-grey']),
        footwear: (p, ctx) =>
          !!p && hasTag(p, 'smooth-leather') && is(p, ['black', ...DARK_BROWNS]) && belongs(p, ctx),
      },
    },
  ),
  {
    id: 'high-low',
    label: 'the smart-casual high-low',
    reads: refSlots(WHITELIST.flatMap((w) => w.all)),
    allOf: WHITELIST.map((w) => w.all),
    test: (o, { ctx }) => {
      const pieces = garmentPieces(o).filter((p) => belongs(p, ctx));
      return WHITELIST.some((w) => w.all.every((ref) => matches(ref, pieces)));
    },
    pieces: (o) => [o.layer, o.bottom, o.footwear],
  },
];

const facts = (o: ResolvedOutfit, ctx: EvalContext): Facts => {
  const { base, nudged } = outfitLevel(o, ctx.occasion);
  return { ctx, level: base, nudged };
};

export const CANON: readonly CanonPair[] = CANON_DEFS.map((def) => ({
  ...def,
  holds: (o, ctx) => def.test(o, facts(o, ctx)),
  pieces: (o, ctx) =>
    (
      def.pieces?.(o, ctx) ?? ALL_SLOTS.filter((s) => def.reads.includes(s)).map((s) => o[s])
    ).filter((p) => p !== null),
}));

/** The ids of the canon pairs the outfit holds, in CANON order. */
export function canonPairs(o: ResolvedOutfit, ctx: EvalContext): string[] {
  const f = facts(o, ctx);
  return CANON.filter((pair) => pair.test(o, f)).map((pair) => pair.id);
}

// ---------- Score terms ----------

/**
 * A score and its note; a note that costs work to build is a function, called only when read. A
 * term without a note only ranks: it is never the evidence for a pick, nor held against an outfit.
 */
type Outcome = readonly [score: number, note?: string | (() => string) | undefined] | null;

/** A score term, with `run` for callers that already hold the outfit's facts. */
interface Term extends Rule {
  run(o: ResolvedOutfit, f: Facts): RuleResult;
}

function result(id: string, out: Outcome): RuleResult {
  if (!out || out[0] === 0) return { ruleId: id, pass: true, score: 0 };
  const note = typeof out[1] === 'function' ? out[1]() : out[1];
  return { ruleId: id, pass: out[0] >= 0, score: out[0], ...(note ? { note } : {}) };
}

function term(
  id: string,
  school: School,
  ref: string,
  reads: readonly Read[],
  evaluate: (o: ResolvedOutfit, f: Facts) => Outcome,
  shape: Pick<Rule, 'perPiece' | 'counts' | 'pairFold'> = {},
): Term {
  const run = (o: ResolvedOutfit, f: Facts): RuleResult => result(id, evaluate(o, f));
  return {
    id,
    school,
    kind: 'score',
    ref,
    reads,
    ...shape,
    run,
    evaluate: (o, ctx) => run(o, facts(o, ctx)),
    scoreOf: (o, ctx) => evaluate(o, facts(o, ctx))?.[0] ?? 0,
  };
}

/**
 * A term that adds a score per garment (a suit once): `value` gives each piece's score and its
 * label for the note.
 */
function pieceTerm(
  id: string,
  school: School,
  ref: string,
  value: (p: Piece, ctx: EvalContext) => readonly [score: number, label: string] | null,
  /** Omitted for a term that only ranks. */
  note?: (labels: readonly string[], ctx: EvalContext) => string,
): Term {
  return term(
    id,
    school,
    ref,
    ALL_SLOTS,
    (o, { ctx }) => {
      const hits = garmentPieces(o).flatMap((p) => {
        const v = value(p, ctx);
        return v && v[0] !== 0 ? [v] : [];
      });
      if (!hits.length) return null;
      const labels = hits.map(([, label]) => label);
      return [hits.reduce((sum, [score]) => sum + score, 0), note?.(labels, ctx)];
    },
    {
      perPiece: {
        scope: 'garments',
        value: (p, ctx) => value(p, ctx)?.[0] ?? 0,
        note: (p, ctx) => {
          const [score, label] = value(p, ctx) ?? [0, ''];
          return score === 0 ? undefined : note?.([label], ctx);
        },
      },
    },
  );
}

/**
 * A term over the three clothing slots, defined by its pair fold (Rule.pairFold): the score comes
 * only from the folded bits; the note reads the outfit to name the pieces.
 */
function foldTerm(
  id: string,
  school: School,
  ref: string,
  fold: PairFold,
  note: (o: ResolvedOutfit, score: number) => string,
): Term {
  return term(
    id,
    school,
    ref,
    ['layer', 'top', 'bottom'],
    (o, { ctx }) => {
      const score = fold.value(foldPairs(fold, o, ctx), ctx);
      return score ? [score, () => note(o, score)] : null;
    },
    { pairFold: fold },
  );
}

/** Two pieces that are separate garments: not the suit's jacket paired with its own trousers. */
const separate = (pair: ClothingPair, a: Piece | null, b: Piece): a is Piece =>
  !!a && !(pair === 'layer-bottom' && a.garment === b.garment);
const coloured = (p: Piece): boolean => isChromatic(p.color);
const temperatureColoured = (p: Piece): boolean => coloured(p) && !isNeutral(p);

const W = WEIGHTS;

// N10 flags for a pair of coloured garments: their intensity gap.
const N10_CLOSE = 1;
const N10_BETWEEN = 2;
const N10_APART = 4;

// R12 flags: the layer and top too close in lightness; the layer is a suit; then tonalBits.
const R12_CLOSE = 1;
const R12_SUIT = 2;
const R12_TONAL_SHIFT = 2;

const LEAN_SCORE: Readonly<Record<Lean, number>> = {
  leads: W.leads,
  in: W.leansIn,
  neutral: 0,
  out: W.leansOut,
  never: 0, // its own term, which says so
  outside: 0, // the outside-event gate's
};
/** What the event makes of the outfit's one accent, worn as clothing. */
function accentScore(p: Piece, ctx: EvalContext): number {
  if (p.slot === 'footwear' || !hasRole(p, 'accent')) return 0;
  switch (accentsAt(ctx.event)) {
    case 'unwelcome':
      return W.accentUnwelcome;
    case 'only a dark one':
      return is(p, DARK_ACCENTS) ? 0 : W.accentUnwelcome;
    case 'welcome':
      return 0;
    case 'encouraged':
      return W.accentEncouraged;
    case 'leads':
      return is(p, DARK_ACCENTS) ? W.accentLeads : W.accentEncouraged;
  }
}
const LOOKS_REF = 'Looks and colour approach';
function lookScore(p: Piece, ctx: EvalContext): number {
  const lean = lookLean(p, ctx);
  const garment = lean === 'wears' ? W.lookWears : lean === 'avoids' ? W.lookAvoids : 0;
  const colour = { in: W.lookColour, avoided: W.lookAvoidsColour, none: 0 };
  return (garment + colour[lookColour(p, ctx) ?? 'none']) * coveredSlots(p.garment).length;
}
function approachScore(p: Piece, ctx: EvalContext): number {
  const fit = approachFit(p, ctx);
  if (!fit) return 0;
  if (fit === 'breaks') return W.notNeutral;
  return approachOf(ctx) === 'pop' ? W.pop : W.earthy;
}
const WEATHER_REF = 'Weather';
const SUEDE = '#suede';
const LEATHER_SOLES = ['oxford', 'derby', 'penny-loafer'];
/** What the weather costs the piece, by the reason given for it: suede, leather soles, or the rest. */
function weatherCost(p: Piece, ctx: EvalContext, why: 'suede' | 'soles' | 'garment'): number {
  const lean = weatherLean(p, ctx);
  if (lean !== 'soft' && lean !== 'strong') return 0;
  const rainy = weatherOf(ctx) === 'rainy';
  const reason =
    rainy && matches(SUEDE, [p])
      ? 'suede'
      : rainy && LEATHER_SOLES.includes(p.garment.id)
        ? 'soles'
        : 'garment';
  if (reason !== why) return 0;
  return (lean === 'soft' ? W.weatherSoft : W.weatherStrong) * coveredSlots(p.garment).length;
}
/** "Jeans are warm for hot weather." */
function weatherNote(labels: readonly string[], ctx: EvalContext): string {
  const weather = weatherOf(ctx);
  const what = `${capital(list(labels))} are`;
  if (weather === 'rainy') return `${what} not at their best in the rain.`;
  const warm = weather === 'hot' || labels.includes('overcoats');
  return `${what} ${warm ? 'warm' : 'light'} for ${weather} weather.`;
}
const phraseOf = (ctx: EvalContext): string => EVENT_BY_ID.get(ctx.event ?? '')?.phrase ?? '';

const canonScore = (held: number): number => Math.min(W.canonCap, held * W.canonPair);

const TERMS: readonly Term[] = [
  term(
    'canon',
    'consensus',
    'Canon',
    [...ALL_SLOTS, 'level'],
    (o, f) => {
      const held = CANON.filter((pair) => pair.test(o, f));
      if (!held.length) return null;
      const label = held.length > 1 ? 'Classic pairings' : 'Classic pairing';
      return [canonScore(held.length), () => `${label}: ${list(held.map((p) => p.label))}.`];
    },
    { counts: { parts: CANON, score: canonScore } },
  ),
  // What the event leans towards. It only ranks (no note): the leans are our reading of advice, so
  // they choose between outfits but never tell the visitor their own clothes are wrong.
  pieceTerm('event-lean', 'heuristic', 'Events', (p, ctx) => {
    const lean = leanOf(p, ctx);
    if (!lean) return null;
    return [LEAN_SCORE[lean] * coveredSlots(p.garment).length, name(p)];
  }),
  pieceTerm('event-colour', 'heuristic', 'Events', (p, ctx) => [
    LEAN_SCORE[colourLeanOf(p, ctx)] * coveredSlots(p.garment).length,
    name(p),
  ]),
  pieceTerm('event-accent', 'heuristic', 'Events', (p, ctx) => [accentScore(p, ctx), name(p)]),
  // The one colour rule every source agrees on, so it is said out loud. Never suggested either.
  pieceTerm(
    'event-white-jacket',
    'consensus',
    'Events',
    (p, ctx) => (colourLeanOf(p, ctx) === 'never' ? [W.neverThere, name(p)] : null),
    () => 'Guests leave white, cream and ecru jackets to the couple.',
  ),
  // What the visitor asked for on the How screen. It only ranks, as the event's leans do.
  pieceTerm('look', 'heuristic', LOOKS_REF, (p, ctx) => [lookScore(p, ctx), name(p)]),
  pieceTerm('colour-approach', 'heuristic', LOOKS_REF, (p, ctx) => [
    approachScore(p, ctx),
    name(p),
  ]),
  // The weather (D61). What suits it only ranks; what it leans away from says why, in one line.
  pieceTerm('weather-suits', 'heuristic', WEATHER_REF, (p, ctx) => [
    weatherLean(p, ctx) === 'suits' ? W.suitsWeather : 0,
    name(p),
  ]),
  pieceTerm('weather-colour', 'heuristic', WEATHER_REF, (p, ctx) => {
    const season = seasonColour(p, ctx);
    if (!season) return null;
    const score = season.strength === 'strong' ? W.seasonStrong : W.seasonModerate;
    return [(season.inSeason ? score : -score) * coveredSlots(p.garment).length, name(p)];
  }),
  pieceTerm(
    'weather-garment',
    'heuristic',
    WEATHER_REF,
    (p, ctx) => [weatherCost(p, ctx, 'garment'), p.garment.plural],
    weatherNote,
  ),
  pieceTerm(
    'weather-suede',
    'one-school',
    WEATHER_REF,
    (p, ctx) => [weatherCost(p, ctx, 'suede'), name(p)],
    () =>
      'Sources disagree on suede in the rain: some makers treat it to shed water, others warn that stains can stay.',
  ),
  pieceTerm(
    'weather-soles',
    'consensus',
    WEATHER_REF,
    (p, ctx) => [weatherCost(p, ctx, 'soles'), name(p)],
    () => 'Leather soles do poorly in the rain; rubber ones cope better.',
  ),
  pieceTerm(
    'weather-out-of-season',
    'heuristic',
    WEATHER_REF,
    (p, ctx) => (weatherLean(p, ctx) === 'never' ? [W.neverThere, p.garment.plural] : null),
    (labels, ctx) =>
      `${capital(list(labels))} are too ${weatherOf(ctx) === 'hot' ? 'warm' : 'light'} for ${weatherOf(ctx)} weather.`,
  ),
  term('weather-no-jacket', 'heuristic', WEATHER_REF, ['layer'], (o, { ctx }) => {
    const lean = o.layer ? null : weatherLean(null, ctx);
    if (lean === 'suits') return [W.suitsWeather];
    return lean === 'soft'
      ? [W.weatherSoft, () => `A jacket or coat helps in ${weatherOf(ctx)} weather.`]
      : null;
  }),
  // No jacket earns what one in the asked-for colours would (as event-no-jacket does), unless
  // the event expects one.
  term('look-no-jacket', 'heuristic', LOOKS_REF, ['layer'], (o, { ctx }) =>
    o.layer || expectsJacket(ctx)
      ? null
      : [(hasPalette(ctx) ? W.lookColour : 0) + (approachOf(ctx) === 'earthy' ? W.earthy : 0)],
  ),
  // A jacket in one of the event's colours earns a point that no jacket can't, so it gets it here.
  term('event-no-jacket', 'heuristic', 'Events', ['layer'], (o, { ctx }) => {
    const lean = o.layer ? null : leanOf(null, ctx);
    if (!lean) return null;
    return lean === 'never'
      ? [W.neverThere, () => `Going without a jacket looks out of place ${phraseOf(ctx)}.`]
      : [LEAN_SCORE[lean] + (coloursLayers(ctx.event, seasonOf(ctx)) ? W.leansIn : 0)];
  }),
  // Never suggested at the event (prefs.ts), so only a piece the visitor owns gets here.
  pieceTerm(
    'event-out-of-place',
    'heuristic',
    'Events',
    (p, ctx) =>
      leanOf(p, ctx) === 'never'
        ? [
            W.neverThere,
            isPluralName(p.garment) || p.slot === 'footwear'
              ? `${capital(p.garment.plural)} look`
              : `A ${lowerName(p.garment)} looks`,
          ]
        : null,
    (labels, ctx) => labels.map((l) => `${l} out of place ${phraseOf(ctx)}.`).join(' '),
  ),
  pieceTerm(
    'rare-colour',
    'heuristic',
    'Ranking',
    (p) => (isRare(p) ? [W.rarePerPiece, name(p)] : null),
    (labels) => `Less common colours: ${list(labels)}.`,
  ),
  // A colour the engine never proposes: pick-only (D17), or not in the garment's lists at all,
  // which the user may still own (D31). Scored, never blocked.
  pieceTerm(
    'pick-only-colour',
    'one-school',
    'D17',
    (p) => {
      if (suggestedColors(p.garment).includes(p.color.id as ColorId)) return null;
      return [
        W.pickOnly,
        pickerColors(p.garment).includes(p.color.id as ColorId)
          ? `Style guides rarely advise a ${name(p)}.`
          : `${capital(p.garment.plural)} aren't usually ${p.color.name.toLowerCase()}.`,
      ];
    },
    (labels) => `${labels.join(' ')} We never suggest one.`,
  ),
  // No accent anywhere: one flag for "this pair holds an accent".
  foldTerm(
    'restraint',
    'consensus',
    'R1',
    {
      width: 1,
      bits: (_pair, a, b) => Number((!!a && hasRole(a, 'accent')) || hasRole(b, 'accent')),
      value: (bits) => (bits ? 0 : W.restraint),
    },
    () => 'No statement colour: neutrals carry the whole outfit.',
  ),
  // The spread of intensity among the coloured garments is the widest gap of any pair of them.
  foldTerm(
    'N10-intensity',
    'consensus',
    'N10',
    {
      width: 3,
      bits: (pair, a, b) => {
        if (!separate(pair, a, b) || !coloured(a) || !coloured(b)) return 0;
        const gap = Math.abs(chroma(a.color) - chroma(b.color));
        if (gap <= INTENSITY_HARMONY) return N10_CLOSE;
        return gap > INTENSITY_CLASH ? N10_APART : N10_BETWEEN;
      },
      value: (bits) =>
        bits & N10_APART
          ? W.intensityClash
          : bits & N10_BETWEEN
            ? 0
            : bits & N10_CLOSE
              ? W.intensityHarmony
              : 0,
    },
    (_o, score) =>
      score > 0
        ? 'The colours share a similar intensity, so they sit well together.'
        : 'The colours differ a lot in intensity, so one shouts over the rest.',
  ),
  term('occasion', 'heuristic', 'R7, Occasion', ['nudged'], (_o, { ctx, nudged }) => {
    const { target, name: occasion } = OCCASIONS[ctx.occasion];
    if (target === null) return null;
    const off = Math.abs(nudged - target);
    const way = nudged > target ? 'dressier' : 'more casual';
    return off
      ? [off * W.occasionPerStep, () => `It reads a little ${way} than ${occasion.toLowerCase()}.`]
      : null;
  }),
  term('R1-accent-on-largest', 'heuristic', 'R1', ['layer', 'bottom'], (o) => {
    const big = [o.bottom, ...(o.layer && !isSuit(o) ? [o.layer] : [])].find(
      (p) => hasRole(p, 'accent') && !is(p, DARK_ACCENTS),
    );
    return big
      ? [
          W.accentOnLargest,
          () =>
            `The ${name(big)} puts a statement colour on a big piece; it works better on a smaller one.`,
        ]
      : null;
  }),
  term('R2-soft-blur', 'heuristic', 'R2', ['top', 'bottom'], (o) =>
    contrastBand(o.top.color, o.bottom.color) === 'soft' &&
    colorDistance(o.top.color, o.bottom.color) < SOFT_BLUR_DE
      ? [
          W.softBlur,
          () => `The ${name(o.top)} and ${name(o.bottom)} are so close they blur into one.`,
        ]
      : null,
  ),
  // A warm and a cool garment: some pair crosses temperatures.
  foldTerm(
    'R3-temperature',
    'one-school',
    'R3',
    {
      width: 1,
      bits: (pair, a, b) => {
        if (!separate(pair, a, b) || !temperatureColoured(a) || !temperatureColoured(b)) return 0;
        const ta = a.color.temperature;
        const tb = b.color.temperature;
        return Number((ta === 'warm' && tb === 'cool') || (ta === 'cool' && tb === 'warm'));
      },
      value: (bits, ctx) => (bits && optionsOf(ctx).temperatureMatched ? W.temperature : 0),
    },
    (o) => {
      const pieces = clothingGarments(o).filter(temperatureColoured);
      const warm = pieces.find((p) => p.color.temperature === 'warm');
      const cool = pieces.find((p) => p.color.temperature === 'cool');
      return `The warm ${warm ? name(warm) : ''} and cool ${cool ? name(cool) : ''} cross temperatures (Temperature-matched is on).`;
    },
  ),
  foldTerm(
    'R6a-complementary',
    'heuristic',
    'R6a',
    {
      width: 1,
      bits: (pair, a, b) =>
        Number(
          separate(pair, a, b) &&
            coloured(a) &&
            coloured(b) &&
            !(isNeutral(a) && isNeutral(b)) &&
            hueDistance(a.color, b.color) >= COMPLEMENTARY_DEG,
        ),
      value: (bits) => (bits ? W.complementary : 0),
    },
    (o) => {
      const pieces = clothingGarments(o).filter(coloured);
      const clash = pieces
        .flatMap((a) => pieces.map((b) => [a, b] as const))
        .find(
          ([a, b]) =>
            a !== b &&
            !(isNeutral(a) && isNeutral(b)) &&
            hueDistance(a.color, b.color) >= COMPLEMENTARY_DEG,
        );
      const [a, b] = clash ?? [o.top, o.bottom];
      return `The ${name(a)} and ${name(b)} sit opposite each other on the colour wheel and fight for attention.`;
    },
  ),
  term('R8-lighter-shoe', 'consensus', 'R8', ['bottom', 'footwear'], (o) => {
    const excess = lightness(o.footwear.color) - lightness(o.bottom.color) - SHOE_ALLOWANCE;
    if (excess <= 0 || (hasTag(o.footwear, 'sneaker') && is(o.footwear, LIGHT_SNEAKERS))) {
      return null;
    }
    return [
      (excess / SHOE_STEP) * W.lighterShoePer005,
      () =>
        `The ${name(o.footwear, { plural: true })} are much lighter than the ${name(o.bottom)}; shoes usually sit darker.`,
    ];
  }),
  term('R9-oxblood-with-black', 'one-school', 'R9', ['bottom', 'footwear'], (o) =>
    is(o.footwear, ['oxblood']) && is(o.bottom, ['black'])
      ? [W.oxbloodWithBlack, 'Oxblood with black can look severe.']
      : null,
  ),
  term('R10-black-with-country', 'one-school', 'R10', ['bottom', 'footwear'], (o) =>
    hasTag(o.footwear, 'smooth-leather') && is(o.footwear, ['black']) && is(o.bottom, COUNTRY)
      ? [
          W.blackWithCountry,
          () =>
            `Black leather reads business while ${o.bottom.color.name.toLowerCase()} reads country; brown shoes sit easier.`,
        ]
      : null,
  ),
  term('R11-oxblood-with-light-grey', 'one-school', 'R11', ['bottom', 'footwear'], (o) =>
    is(o.footwear, ['oxblood']) && is(o.bottom, ['light-grey'])
      ? [W.oxbloodWithLightGrey, 'Oxblood with light grey divides opinion.']
      : null,
  ),
  term('R11-oxblood-with-navy', 'one-school', 'R11', ['bottom', 'footwear'], (o) =>
    is(o.footwear, ['oxblood']) && is(o.bottom, ['navy'])
      ? [W.oxbloodWithNavy, 'Oxblood with navy is a go-to pairing for some.']
      : null,
  ),
  term('R7-light-brown-at-business', 'consensus', 'R7', ['footwear', 'level'], (o, { level }) =>
    level >= 4 && dressShoe(o, LIGHT_BROWNS)
      ? [
          W.lightBrownAtBusiness,
          () => `Light browns are the least formal shoe colour, a step down for business dress.`,
        ]
      : null,
  ),
  // A layer too close to the top, unless it is a suit or the outfit is tonal (R4, by its pairs).
  foldTerm(
    'R12-layer-separation',
    'consensus',
    'R12',
    {
      width: 4,
      bits: (pair, a, b) =>
        (pair === 'layer-top' && a && deltaL(a.color, b.color) < LAYER_SEPARATION ? R12_CLOSE : 0) |
        (pair === 'layer-bottom' && a?.garment === b.garment ? R12_SUIT : 0) |
        (tonalBits(a, b) << R12_TONAL_SHIFT),
      value: (bits) =>
        bits & R12_CLOSE && !(bits & R12_SUIT) && !tonalFromBits(bits >> R12_TONAL_SHIFT)
          ? W.layerSeparation
          : 0,
    },
    (o) =>
      `The ${o.layer ? name(o.layer) : ''} and ${name(o.top)} are too close to read as separate layers.`,
  ),
  foldTerm(
    'R13-accent-layer',
    'heuristic',
    'R13',
    {
      width: 1,
      bits: (pair, a, b) =>
        Number(
          pair !== 'top-bottom' &&
            !!a &&
            hasRole(a, 'accent') &&
            !isNeutral(b) &&
            !hasRole(b, 'soft-accent'),
        ),
      value: (bits) => (bits ? W.accentLayer : 0),
    },
    (o) =>
      `A statement-colour ${o.layer?.garment.name.toLowerCase() ?? 'layer'} wants a neutral top and bottom.`,
  ),
  term(
    'N1-shirt-lighter-than-jacket',
    'consensus',
    'N1',
    ['layer', 'top', 'level'],
    (o, { level }) =>
      level >= 4 &&
      o.layer &&
      hasTag(o.layer, 'tailored-jacket') &&
      // The rule is about shirts, not knits, and no shirt is lighter than a white one.
      hasTag(o.top, 'woven') &&
      !is(o.top, ['optic-white']) &&
      lightness(o.top.color) - lightness(o.layer.color) < SHIRT_LIGHTER
        ? [
            W.shirtLighter,
            () =>
              `In tailoring the shirt should be well lighter than the jacket; the ${name(o.top)} is too close.`,
          ]
        : null,
  ),
  term('N3-odd-jacket-matches-trousers', 'consensus', 'N3', ['layer', 'bottom'], (o) => {
    const jacket = oddJacket(o);
    return jacket &&
      sameHueFamily(jacket.color, o.bottom.color) &&
      deltaL(jacket.color, o.bottom.color) < ODD_JACKET_SAME_FAMILY
      ? [
          W.oddJacketMatch,
          () =>
            `The ${name(jacket)} is too close to the ${name(o.bottom)}; it looks like half a suit.`,
        ]
      : null;
  }),
  // N4 and N5 reward a jacket worn well, so, like the classic pairs, only where one belongs (D58).
  term('N4-dark-over-light', 'one-school', 'N4', ['layer', 'bottom'], (o, { ctx }) => {
    const jacket = oddJacket(o);
    return jacket && belongs(jacket, ctx) && lightness(jacket.color) < lightness(o.bottom.color)
      ? [W.darkOverLight, 'A darker jacket over lighter trousers is the easier balance.']
      : null;
  }),
  term('N5-grey-odd-trouser', 'consensus', 'N5', ['layer', 'bottom'], (o, { ctx }) => {
    const jacket = oddJacket(o);
    if (!jacket || !belongs(jacket, ctx) || is(jacket, GREYS) || !trousers(o.bottom)) return null;
    if (is(o.bottom, GREYS)) {
      return [W.greyOddTrouser, 'Grey trousers go with almost any odd jacket.'];
    }
    // The runners-up: cream (an older Permanent Style ranking) and tan, i.e. khaki (Flusser p. 114).
    if (is(o.bottom, ['cream']))
      return [W.secondOddTrouser, 'Cream trousers go with most odd jackets.'];
    return is(o.bottom, ['khaki'])
      ? [W.secondOddTrouser, 'Khaki trousers go with most odd jackets.']
      : null;
  }),
  term('N7-english-brown', 'one-school', 'N7', ['bottom', 'footwear'], (o, { ctx }) =>
    optionsOf(ctx).shoeSchool === 'english' &&
    is(o.bottom, ['navy', 'charcoal']) &&
    dressShoe(o, BROWN_SHOES)
      ? [
          W.englishBrown,
          () =>
            `The English school wears black, not brown, with ${o.bottom.color.name.toLowerCase()}.`,
        ]
      : null,
  ),
  term(
    'N7-continental-navy-black',
    'one-school',
    'N7, R11',
    ['bottom', 'footwear', 'level'],
    (o, { ctx, level }) =>
      optionsOf(ctx).shoeSchool === 'continental' &&
      level === 5 &&
      is(o.bottom, ['navy']) &&
      dressShoe(o, ['black'])
        ? [W.continentalNavyBlack, 'The Continental school reaches for dark brown with navy first.']
        : null,
  ),
  term(
    'D10-structured-coat-with-sneakers',
    'one-school',
    'Contested pairings',
    ['layer', 'footwear'],
    (o) =>
      o.layer && hasTag(o.layer, 'structured') && hasTag(o.footwear, 'sneaker')
        ? [W.contested, 'Some guides keep sneakers to unstructured jackets.']
        : null,
  ),
  term('D10-polo-under-blazer', 'one-school', 'Contested pairings', ['layer', 'top'], (o) =>
    o.top.garment.id === 'polo' && o.layer && hasTag(o.layer, 'tailored-jacket')
      ? [W.contested, 'A pique polo under a tailored jacket divides opinion.']
      : null,
  ),
  term(
    'D10-black-shoes-at-smart-casual',
    'one-school',
    'Contested pairings',
    ['footwear', 'level'],
    (o, { level }) =>
      level === 3 && dressShoe(o, ['black'])
        ? [W.blackAtSmartCasual, 'Some guides find black shoes too formal for smart casual.']
        : null,
  ),
  term(
    'suit-at-business-casual',
    'heuristic',
    'Occasion',
    ['layer', 'bottom', 'level'],
    (o, { level }) =>
      isSuit(o) && level <= 4
        ? [W.suitAtFour, 'A full suit is more than business casual needs; separates fit better.']
        : null,
  ),
];

export const SCORE_TERMS: readonly Rule[] = TERMS;

export interface Scored {
  outfit: ResolvedOutfit;
  score: number;
  /** The terms that moved the score, in SCORE_TERMS order. */
  terms: RuleResult[];
  /** Canon pair ids held. Stamping the outfit takes more than one pair (stamp.ts). */
  canon: readonly string[];
}

/** Scores an outfit. It doesn't check gates: rank only outfits that pass them. */
export function scoreOutfit(o: ResolvedOutfit, ctx: EvalContext): Scored {
  const f = facts(o, ctx);
  const terms = TERMS.map((t) => t.run(o, f)).filter((r) => r.score !== 0);
  return {
    outfit: o,
    score: terms.reduce((sum, t) => sum + t.score, 0),
    terms,
    canon: CANON.filter((pair) => pair.test(o, f)).map((pair) => pair.id),
  };
}
