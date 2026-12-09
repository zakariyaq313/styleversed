/**
 * What every rule shares, gate or score (docs/styling-rules.md). Pure; no React.
 */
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

export interface Rule {
  id: string;
  school: School;
  kind: 'gate' | 'score';
  /** The styling-rules.md entry it implements. */
  ref: string;
  evaluate(o: ResolvedOutfit, ctx: EvalContext): RuleResult;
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
