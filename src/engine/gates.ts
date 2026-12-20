/**
 * Gates: rules an outfit must pass before it can be suggested (docs/styling-rules.md).
 *
 * The find and whole-outfit paths never suggest an outfit that fails a gate; the check path
 * reports each failure with its note. Each gate carries the label of the evidence behind it.
 */
import type { ColorId } from '../data/colors';
import { VETOES } from '../data/garments';
import { isPluralName } from '../data/wording';
import { OCCASIONS, windowAt } from '../data/occasions';
import {
  CONTRAST_BALANCED,
  clothing,
  deltaL,
  garmentPieces,
  lightness,
  outfitLevel,
  pieceRange,
  rangeGap,
} from './metrics';
import type { Piece, ResolvedOutfit } from './resolve';
import {
  ALL_SLOTS,
  capital,
  foldPairs,
  hasRole,
  matches,
  pieceName as name,
  refSlots,
} from './rules';
import type { EvalContext, PairFold, Read, Rule, RuleResult, Scope } from './rules';

export type { EvalContext, Read, Rule, RuleResult, School, Scope } from './rules';

const pass = (ruleId: string): RuleResult => ({ ruleId, pass: true, score: 0 });
const fail = (ruleId: string, note: string): RuleResult => ({
  ruleId,
  pass: false,
  score: 0,
  note,
});

export const BROWN_SHOES: readonly ColorId[] = [
  'tan',
  'snuff',
  'saddle',
  'tobacco',
  'chocolate',
  'espresso',
];
export const TAILORED_BOTTOMS: readonly string[] = ['wool-trousers', 'suit'];
/** N6: dark tailoring is a tailored bottom below this lightness. */
export const DARK_TAILORING_L = 0.4;
const DARK_TAILORING_SHOE_L = 0.42;
const DARK_TAILORING_MID_BROWN_L = 0.48;
/** R5 */
const DOUBLE_DENIM_GAP = CONTRAST_BALANCED;
/** R7: the most levels apart two pieces may be and still share an outfit (owner decision 2026-12-09). */
export const FORMALITY_GAP_MAX = 1;

const scopePieces = (o: ResolvedOutfit, scope: Scope): Piece[] =>
  scope === 'garments' ? garmentPieces(o) : clothing(o);
const scopeReads = (scope: Scope): readonly Read[] =>
  scope === 'garments' ? ALL_SLOTS : ['layer', 'top', 'bottom'];

/** A gate that fails exactly when some pair of pieces fails; `evaluate` is derived from it. */
function pairGate(
  gate: Pick<Rule, 'id' | 'school' | 'ref'>,
  scope: Scope,
  fails: (a: Piece, b: Piece, ctx: EvalContext) => boolean,
  note: (a: Piece, b: Piece) => string,
): Rule {
  return {
    ...gate,
    kind: 'gate',
    reads: scopeReads(scope),
    perPair: { scope, fails },
    evaluate(o, ctx) {
      const pieces = scopePieces(o, scope);
      for (let i = 0; i < pieces.length; i++) {
        for (let j = i + 1; j < pieces.length; j++) {
          const a = pieces[i];
          const b = pieces[j];
          if (a && b && fails(a, b, ctx)) return fail(gate.id, note(a, b));
        }
      }
      return pass(gate.id);
    },
  };
}

/** A gate that fails exactly when some single piece fails; `evaluate` is derived from it. */
function pieceGate(
  gate: Pick<Rule, 'id' | 'school' | 'ref'>,
  scope: Scope,
  fails: (p: Piece, ctx: EvalContext) => boolean,
  note: (p: Piece, ctx: EvalContext) => string,
): Rule {
  return {
    ...gate,
    kind: 'gate',
    reads: scopeReads(scope),
    perPiece: { scope, value: (p, ctx) => Number(fails(p, ctx)), note },
    evaluate(o, ctx) {
      const off = scopePieces(o, scope).find((p) => fails(p, ctx));
      return off ? fail(gate.id, note(off, ctx)) : pass(gate.id);
    },
  };
}

const vetoGates: Rule[] = VETOES.map((veto) => ({
  id: `veto:${veto.id}`,
  school: veto.school,
  kind: 'gate',
  ref: 'R14',
  reads: refSlots(veto.all),
  allOf: [veto.all],
  evaluate(o) {
    const pieces = garmentPieces(o);
    return veto.all.every((ref) => matches(ref, pieces)) ? fail(this.id, veto.note) : pass(this.id);
  },
}));

const isAccent = (p: Piece): boolean => hasRole(p, 'accent');
const isColoured = (p: Piece): boolean => isAccent(p) || hasRole(p, 'soft-accent');

/** R6b by pairs: one flag for "this pair isn't two coloured pieces" (a missing layer isn't). */
const THREE_COLOURED: PairFold = {
  width: 1,
  bits: (_pair, a, b) => Number(!a || !isColoured(a) || !isColoured(b)),
  value: (bits) => Number(bits === 0),
};

export const GATES: readonly Rule[] = [
  ...vetoGates,
  pairGate(
    { id: 'two-accents', school: 'heuristic', ref: 'R1, R6c' },
    'clothing',
    (a, b) => isAccent(a) && isAccent(b),
    (a, b) => `${capital(name(a))} and ${name(b)} are both statement colours; one is plenty.`,
  ),
  {
    id: 'three-accents',
    school: 'heuristic',
    kind: 'gate',
    ref: 'R6b',
    reads: ['layer', 'top', 'bottom'],
    // Three coloured clothing pieces means every pair is coloured, so: no pair falls short.
    pairFold: THREE_COLOURED,
    evaluate(o, ctx) {
      return THREE_COLOURED.value(foldPairs(THREE_COLOURED, o, ctx), ctx)
        ? fail(
            this.id,
            'Three coloured pieces compete with each other; let neutrals carry most of the outfit.',
          )
        : pass(this.id);
    },
  },
  // Neutrals should carry the clothing: fewer than all-but-one neutral means two pieces of colour.
  pairGate(
    { id: 'too-few-neutrals', school: 'heuristic', ref: 'R1' },
    'clothing',
    (a, b) => !hasRole(a, 'neutral') && !hasRole(b, 'neutral'),
    () => 'Neutrals should carry the outfit; here most of the clothing is colour.',
  ),
  pairGate(
    { id: 'double-denim-gap', school: 'heuristic', ref: 'R5' },
    'clothing',
    (a, b) =>
      hasRole(a, 'denim') &&
      hasRole(b, 'denim') &&
      a.garment !== b.garment &&
      deltaL(a.color, b.color) < DOUBLE_DENIM_GAP,
    (a, b) =>
      `The ${name(a)} and ${name(b)} are too close in shade; double denim works with a clear light-dark gap.`,
  ),
  pairGate(
    { id: 'formality-gap', school: 'heuristic', ref: 'R7' },
    'garments',
    (a, b) => rangeGap(pieceRange(a), pieceRange(b)) > FORMALITY_GAP_MAX,
    (a, b) => `The ${name(a)} and the ${name(b)} are too far apart in how dressed-up they are.`,
  ),
  pieceGate(
    { id: 'outside-event', school: 'heuristic', ref: 'R7, Occasion' },
    'garments',
    (p, { occasion, event }) => {
      const window = windowAt(occasion, event);
      return rangeGap(pieceRange(p), { min: window[0], max: window[1] }) > 0;
    },
    (p, { occasion, event }) => {
      const window = windowAt(occasion, event);
      const occasionName = OCCASIONS[occasion].name;
      const way = pieceRange(p).max < window[0] ? 'casual' : 'dressy';
      return `The ${name(p)} ${isPluralName(p.garment) ? 'are' : 'is'} too ${way} for ${occasionName.toLowerCase()}.`;
    },
  ),
  {
    id: 'brown-with-black-tailoring',
    school: 'consensus',
    kind: 'gate',
    ref: 'R9',
    reads: ['bottom', 'footwear'],
    evaluate(o) {
      const black = TAILORED_BOTTOMS.includes(o.bottom.garment.id) && o.bottom.color.id === 'black';
      return black && BROWN_SHOES.includes(o.footwear.color.id as ColorId)
        ? fail(
            this.id,
            'Brown shoes don’t go with a black suit or black tailored trousers; wear black.',
          )
        : pass(this.id);
    },
  },
  {
    id: 'light-shoe-dark-tailoring',
    school: 'consensus',
    kind: 'gate',
    ref: 'N6',
    reads: ['bottom', 'footwear', 'level'],
    evaluate(o, { occasion }) {
      const dark =
        TAILORED_BOTTOMS.includes(o.bottom.garment.id) &&
        lightness(o.bottom.color) < DARK_TAILORING_L;
      if (!dark || !o.footwear.garment.tags.includes('dress-shoe')) return pass(this.id);
      const limit =
        outfitLevel(o, occasion).base <= 4 ? DARK_TAILORING_MID_BROWN_L : DARK_TAILORING_SHOE_L;
      return lightness(o.footwear.color) > limit
        ? fail(
            this.id,
            `The ${name(o.footwear, { plural: true })} are too light for ${o.bottom.color.name.toLowerCase()} tailoring; dark tailoring takes darker shoes.`,
          )
        : pass(this.id);
    },
  },
];

/** Every gate the outfit fails, in GATES order. */
export function failedGates(o: ResolvedOutfit, ctx: EvalContext): RuleResult[] {
  return GATES.map((g) => g.evaluate(o, ctx)).filter((r) => !r.pass);
}
