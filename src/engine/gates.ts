/**
 * Gates: rules an outfit must pass before it can be suggested (docs/styling-rules.md).
 *
 * The find and whole-outfit paths never suggest an outfit that fails a gate; the check path
 * reports each failure with its note. Each gate carries the label of the evidence behind it.
 */
import type { ColorId } from '../data/colors';
import { VETOES } from '../data/garments';
import { OCCASIONS } from '../data/occasions';
import type { Occasion } from '../data/occasions';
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

export type School = 'consensus' | 'one-school' | 'heuristic';

export interface EvalContext {
  occasion: Occasion;
}

export interface RuleResult {
  ruleId: string;
  pass: boolean;
  score: number;
  /** One plain-English sentence, present when the rule fails. */
  note?: string;
}

export interface Rule {
  id: string;
  school: School;
  kind: 'gate' | 'score';
  /** The styling-rules.md entry it implements. */
  ref: string;
  evaluate(o: ResolvedOutfit, ctx: EvalContext): RuleResult;
}

const pass = (ruleId: string): RuleResult => ({ ruleId, pass: true, score: 0 });
const fail = (ruleId: string, note: string): RuleResult => ({
  ruleId,
  pass: false,
  score: 0,
  note,
});

const name = (p: Piece): string => `${p.color.name.toLowerCase()} ${p.garment.name.toLowerCase()}`;
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const hasRole = (p: Piece, role: string): boolean =>
  (p.color.roles as readonly string[]).includes(role);

const BROWN_SHOES: readonly ColorId[] = [
  'tan',
  'snuff',
  'cognac',
  'tobacco',
  'chocolate',
  'espresso',
];
const TAILORED_BOTTOMS: readonly string[] = ['wool-trousers', 'suit'];
/** N6: dark tailoring is a tailored bottom below this lightness. */
const DARK_TAILORING_L = 0.4;
const DARK_TAILORING_SHOE_L = 0.42;
const DARK_TAILORING_MID_BROWN_L = 0.48;
/** R5 */
const DOUBLE_DENIM_GAP = CONTRAST_BALANCED;
/** R7: pieces this many levels apart can't share an outfit. */
const FORMALITY_GAP_MAX = 1;

function matches(ref: string, pieces: readonly Piece[]): boolean {
  return ref.startsWith('#')
    ? pieces.some((p) => p.garment.tags.includes(ref.slice(1)))
    : pieces.some((p) => p.garment.id === ref);
}

const vetoGates: Rule[] = VETOES.map((veto) => ({
  id: `veto:${veto.id}`,
  school: veto.school,
  kind: 'gate',
  ref: 'R14',
  evaluate(o) {
    const pieces = garmentPieces(o);
    return veto.all.every((ref) => matches(ref, pieces)) ? fail(this.id, veto.note) : pass(this.id);
  },
}));

export const GATES: readonly Rule[] = [
  ...vetoGates,
  {
    id: 'two-accents',
    school: 'heuristic',
    kind: 'gate',
    ref: 'R1, R6c',
    evaluate(o) {
      const accents = clothing(o).filter((p) => hasRole(p, 'accent'));
      return accents.length > 1
        ? fail(
            this.id,
            `${capital(accents.map(name).join(' and '))} are both statement colours; one is plenty.`,
          )
        : pass(this.id);
    },
  },
  {
    id: 'three-accents',
    school: 'heuristic',
    kind: 'gate',
    ref: 'R6b',
    evaluate(o) {
      const coloured = clothing(o).filter((p) => hasRole(p, 'accent') || hasRole(p, 'soft-accent'));
      return coloured.length > 2
        ? fail(
            this.id,
            'Three coloured pieces compete with each other; let neutrals carry most of the outfit.',
          )
        : pass(this.id);
    },
  },
  {
    id: 'too-few-neutrals',
    school: 'heuristic',
    kind: 'gate',
    ref: 'R1',
    evaluate(o) {
      const pieces = clothing(o);
      const neutrals = pieces.filter((p) => hasRole(p, 'neutral')).length;
      return neutrals < pieces.length - 1
        ? fail(this.id, 'Neutrals should carry the outfit; here most of the clothing is colour.')
        : pass(this.id);
    },
  },
  {
    id: 'double-denim-gap',
    school: 'heuristic',
    kind: 'gate',
    ref: 'R5',
    evaluate(o) {
      const denim = clothing(o).filter((p) => hasRole(p, 'denim'));
      for (let i = 0; i < denim.length; i++) {
        for (let j = i + 1; j < denim.length; j++) {
          const a = denim[i];
          const b = denim[j];
          if (a && b && a.garment !== b.garment && deltaL(a.color, b.color) < DOUBLE_DENIM_GAP) {
            return fail(
              this.id,
              `The ${name(a)} and ${name(b)} are too close in shade; double denim works with a clear light-dark gap.`,
            );
          }
        }
      }
      return pass(this.id);
    },
  },
  {
    id: 'formality-gap',
    school: 'heuristic',
    kind: 'gate',
    ref: 'R7',
    evaluate(o) {
      const pieces = garmentPieces(o);
      for (let i = 0; i < pieces.length; i++) {
        for (let j = i + 1; j < pieces.length; j++) {
          const a = pieces[i];
          const b = pieces[j];
          if (a && b && rangeGap(pieceRange(a), pieceRange(b)) > FORMALITY_GAP_MAX) {
            return fail(
              this.id,
              `The ${name(a)} and the ${name(b)} are too far apart in how dressed-up they are.`,
            );
          }
        }
      }
      return pass(this.id);
    },
  },
  {
    id: 'outside-event',
    school: 'heuristic',
    kind: 'gate',
    ref: 'R7, Occasion',
    evaluate(o, { occasion }) {
      const { window, name: occasionName } = OCCASIONS[occasion];
      const off = garmentPieces(o).find(
        (p) => rangeGap(pieceRange(p), { min: window[0], max: window[1] }) > 0,
      );
      return off
        ? fail(
            this.id,
            `The ${name(off)} is too ${pieceRange(off).max < window[0] ? 'casual' : 'dressy'} for ${occasionName.toLowerCase()}.`,
          )
        : pass(this.id);
    },
  },
  {
    id: 'brown-with-black-tailoring',
    school: 'consensus',
    kind: 'gate',
    ref: 'R9',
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
            `The ${name(o.footwear)} are too light for ${o.bottom.color.name.toLowerCase()} tailoring; dark tailoring takes darker shoes.`,
          )
        : pass(this.id);
    },
  },
  {
    id: 'custom-only-colour',
    school: 'heuristic',
    kind: 'gate',
    ref: 'Colour-dependent gates',
    evaluate(o) {
      const odd = garmentPieces(o).find((p) =>
        (p.garment.customOnlyColors ?? []).includes(p.color.id as ColorId),
      );
      return odd
        ? fail(this.id, `A ${name(odd)} is unusual enough that we never suggest it.`)
        : pass(this.id);
    },
  },
];

/** Every gate the outfit fails, in GATES order. */
export function failedGates(o: ResolvedOutfit, ctx: EvalContext): RuleResult[] {
  return GATES.map((g) => g.evaluate(o, ctx)).filter((r) => !r.pass);
}
