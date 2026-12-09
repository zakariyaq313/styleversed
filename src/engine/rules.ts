/**
 * What every rule shares, gate or score (docs/styling-rules.md). Pure; no React.
 */
import { GARMENTS, coveredSlots } from '../data/garments';
import type { Occasion } from '../data/occasions';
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
  /** Omitted means DEFAULT_STYLE_OPTIONS. */
  options?: StyleOptions;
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
  perPiece?: { scope: Scope; value(p: Piece, ctx: EvalContext): number };
  /**
   * The rule fires exactly when, for some list here, every garment id or #tag in it is among the
   * outfit's garments (VETOES, WHITELIST): a gate then fails. Lets the enumerator use bitmasks.
   */
  allOf?: readonly (readonly string[])[];
  /** Gates only: the outfit fails exactly when some pair of pieces in scope fails. */
  perPair?: { scope: Scope; fails(a: Piece, b: Piece, ctx: EvalContext): boolean };
  /**
   * Score terms only: the score is `score(n)` for the number of `parts` that hold (the canon,
   * capped), so the enumerator can count parts separately.
   */
  counts?: {
    parts: readonly {
      reads: readonly Read[];
      /** As Rule.allOf: the part holds exactly when every ref of some list is present. */
      allOf?: readonly (readonly string[])[];
      holds(o: ResolvedOutfit, ctx: EvalContext): boolean;
    }[];
    score(held: number): number;
  };
  evaluate(o: ResolvedOutfit, ctx: EvalContext): RuleResult;
  /** Score terms: the score alone, without building the note (for ranking many outfits). */
  scoreOf?(o: ResolvedOutfit, ctx: EvalContext): number;
}

export const optionsOf = (ctx: EvalContext): StyleOptions => ctx.options ?? DEFAULT_STYLE_OPTIONS;

/** "coral dress shirt": the colour and garment, in lower case, for notes. */
export const pieceName = (p: Piece): string =>
  `${p.color.name.toLowerCase()} ${p.garment.name.toLowerCase()}`;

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
