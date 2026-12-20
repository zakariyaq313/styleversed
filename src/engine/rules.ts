/**
 * What every rule shares, gate or score (docs/styling-rules.md). Pure; no React.
 */
import { lowerName } from '../data/wording';
import { GARMENTS, coveredSlots } from '../data/garments';
import type { WeddingTime } from '../data/eventColours';
import type { Occasion } from '../data/occasions';
import type { Prefs } from './prefs';
import type { Piece, ResolvedOutfit } from './resolve';

export type School = 'consensus' | 'one-school' | 'heuristic';

/** The user's style options (styling-rules.md, "Style options"). */
export interface StyleOptions {
  shoeSchool: 'continental' | 'english';
  temperatureMatched: boolean;
}

export const DEFAULT_STYLE_OPTIONS: StyleOptions = {
  shoeSchool: 'continental',
  temperatureMatched: false,
};

export interface EvalContext {
  occasion: Occasion;
  /** The event's id, for its leans (events.ts). Omitted, or 'none', means none apply. */
  event?: string;
  /** When a wedding is (eventColours.ts). Omitted means the visitor isn't sure. */
  time?: WeddingTime;
  /** Omitted means DEFAULT_STYLE_OPTIONS. */
  options?: StyleOptions;
  /** The visitor's preferences (prefs.ts). Omitted means DEFAULT_PREFS. */
  prefs?: Prefs;
}

export interface RuleResult {
  ruleId: string;
  pass: boolean;
  /** A gate scores 0. A score term adds this to the outfit's score (negative is a penalty). */
  score: number;
  /** One plain-English sentence: why a gate failed, or what a score term rewarded or penalised. */
  note?: string;
}

export type SlotRead = 'layer' | 'top' | 'bottom' | 'footwear';
/**
 * What a rule looks at: slots, the outfit's base formality level (`level`), or its level after
 * the colour nudge (`nudged`). The context (occasion, style options) is always available.
 */
export type Read = SlotRead | 'level' | 'nudged';
export const ALL_SLOTS: readonly SlotRead[] = ['layer', 'top', 'bottom', 'footwear'];

/** Which pieces a per-piece or per-pair rule runs over (see metrics: garmentPieces, clothing). */
export type Scope = 'garments' | 'clothing';

/** One of the three pairs of clothing slots. In 'layer-top' and 'layer-bottom' the layer may be null. */
export type ClothingPair = 'layer-top' | 'layer-bottom' | 'top-bottom';

/**
 * A rule over the three clothing slots that is exactly a fold of its pairs: `bits` gives a pair's
 * facts as up to `width` bit flags, and the rule's value depends only on the OR of the three
 * pairs' flags (an "every pair" condition is written as "no pair fails it"). The rule's own
 * `evaluate` is built from these, so the enumerator can tabulate clothing by pairs instead of
 * running the rule on every layer, top and bottom combination.
 */
export interface PairFold {
  width: number;
  bits(pair: ClothingPair, a: Piece | null, b: Piece, ctx: EvalContext): number;
  /** Gates: non-zero fails. Score terms: the score. Canon parts: 1 when the part holds. */
  value(bits: number, ctx: EvalContext): number;
}

/** The OR of a fold's flags over the outfit's three clothing pairs. */
export function foldPairs(fold: PairFold, o: ResolvedOutfit, ctx: EvalContext): number {
  return (
    fold.bits('layer-top', o.layer, o.top, ctx) |
    fold.bits('layer-bottom', o.layer, o.bottom, ctx) |
    fold.bits('top-bottom', o.top, o.bottom, ctx)
  );
}

export interface Rule {
  id: string;
  school: School;
  kind: 'gate' | 'score';
  /** The styling-rules.md entry it implements. */
  ref: string;
  /**
   * Everything the rule's result depends on. The enumerator evaluates a rule once per distinct
   * combination of these and reuses the result, so this must be complete (enumerate.test.ts).
   */
  reads: readonly Read[];
  /**
   * The rule is a sum over single pieces: a score term adds `value` for each piece in scope; a
   * gate fails when any piece's value is non-zero. Lets the enumerator work per piece.
   */
  perPiece?: {
    scope: Scope;
    value(p: Piece, ctx: EvalContext): number;
    /** What the rule says of this piece alone, where its value isn't zero. */
    note?(p: Piece, ctx: EvalContext): string | undefined;
  };
  /**
   * The rule fires exactly when, for some list here, every garment id or #tag in it is among the
   * outfit's garments (VETOES, WHITELIST): a gate then fails. Lets the enumerator use bitmasks.
   */
  allOf?: readonly (readonly string[])[];
  /** Gates only: the outfit fails exactly when some pair of pieces in scope fails. */
  perPair?: { scope: Scope; fails(a: Piece, b: Piece, ctx: EvalContext): boolean };
  /** Reads exactly the three clothing slots, as a fold of their pairs (see PairFold). */
  pairFold?: PairFold;
  /**
   * Score terms only: the score is `score(n)` for the number of `parts` that hold (the canon,
   * capped), so the enumerator can count parts separately.
   */
  counts?: {
    parts: readonly {
      reads: readonly Read[];
      /** As Rule.allOf, over the garments that belong at the event (events.ts). */
      allOf?: readonly (readonly string[])[];
      /** As Rule.pairFold: the part holds exactly when the fold's value is 1. */
      pairFold?: PairFold;
      everyPiece?: EveryPiece;
      holds(o: ResolvedOutfit, ctx: EvalContext): boolean;
    }[];
    score(held: number): number;
  };
  evaluate(o: ResolvedOutfit, ctx: EvalContext): RuleResult;
  /** Score terms: the score alone, without building the note (for ranking many outfits). */
  scoreOf?(o: ResolvedOutfit, ctx: EvalContext): number;
}

/**
 * A canon part that holds exactly when the outfit is at `level` and every slot's piece passes its
 * own test (a missing layer is null). One condition per piece, so the enumerator keeps a bit per
 * candidate instead of running the part per outfit.
 */
export interface EveryPiece {
  level: number;
  pieces: Record<SlotRead, (p: Piece | null, ctx: EvalContext) => boolean>;
}

/** Whether an outfit at `level` meets an EveryPiece part. */
export const meetsEveryPiece = (
  e: EveryPiece,
  o: ResolvedOutfit,
  level: number,
  ctx: EvalContext,
): boolean => level === e.level && ALL_SLOTS.every((s) => e.pieces[s](o[s], ctx));

export const optionsOf = (ctx: EvalContext): StyleOptions => ctx.options ?? DEFAULT_STYLE_OPTIONS;

/** Lowercase a name's first letter for mid-sentence, unless the name needs it (T-shirt). */
export const midSentence = (s: string): string =>
  /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;

/**
 * A piece in a sentence: its library colour and plain garment name ("optic white casual
 * shirt"), or the garment's plural for shoes ("black leather Chelsea boots").
 */
export const pieceName = (p: Piece, { plural = false } = {}): string =>
  `${p.color.name.toLowerCase()} ${plural ? p.garment.plural : lowerName(p.garment)}`;

export const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export const hasRole = (p: Piece, role: string): boolean =>
  (p.color.roles as readonly string[]).includes(role);

export const hasTag = (p: Piece, tag: string): boolean => p.garment.tags.includes(tag);

/** A garment id, or a tag prefixed with '#', is present among the pieces (VETOES, WHITELIST). */
export function matches(ref: string, pieces: readonly Piece[]): boolean {
  return ref.startsWith('#')
    ? pieces.some((p) => p.garment.tags.includes(ref.slice(1)))
    : pieces.some((p) => p.garment.id === ref);
}

/** The slots that any garment matching one of these refs can fill (for VETOES and WHITELIST). */
export function refSlots(refs: readonly string[]): SlotRead[] {
  const slots = new Set<string>();
  for (const g of GARMENTS) {
    const hit = refs.some((ref) =>
      ref.startsWith('#') ? g.tags.includes(ref.slice(1)) : g.id === ref,
    );
    if (hit) for (const s of coveredSlots(g)) slots.add(s);
  }
  return ALL_SLOTS.filter((s) => slots.has(s));
}
