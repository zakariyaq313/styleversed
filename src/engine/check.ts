/**
 * The check path (CLAUDE.md §7.10): no enumeration. The verdict lists the user's outfit's failing
 * gates and large penalties, each with its evidence tier and sources; the fixes are small changes,
 * each re-checked before it is offered.
 */
import type { ColorId } from '../data/colors';
import { GARMENTS, coveredSlots, suggestedColors } from '../data/garments';
import { OCCASIONS } from '../data/occasions';
import { colourLeanOf, leanOf } from './events';
import { GATES } from './gates';
import { contrastBand, pieceRange, type ContrastBand } from './metrics';
import { prefsOf, suggestable } from './prefs';
import { resolve, type OutfitIds, type Piece, type PieceIds } from './resolve';
import { ALL_SLOTS, type EvalContext, type School, type SlotRead } from './rules';
import { SCORE_TERMS, scoreOutfit } from './score';
import { sourceLine } from './sources';
import { weatherLean } from './weather';

/** A penalty this large or larger is worth a line in the verdict; smaller ones only rank. */
export const LARGE_PENALTY = -1;

/** Brown shoes for black ones with country colours, most suggested first (CLAUDE.md §7.10). */
const BROWNS: readonly ColorId[] = ['tobacco', 'chocolate', 'espresso', 'saddle'];

export interface Issue {
  ruleId: string;
  kind: 'gate' | 'penalty';
  note: string;
  school: School;
  /** The evidence tier and sources, as one line. */
  source: string;
}

export interface Fix {
  changes: { slot: SlotRead; ids: PieceIds }[];
  outfit: OutfitIds;
  /** The issues it clears. */
  resolves: string[];
  /** Nothing is left to look at once it's made. */
  clean: boolean;
}

/** What's wrong with one piece, said of that piece alone, and the change that settles it if there is one. */
export interface Point {
  slot: SlotRead;
  ruleId: string;
  note: string;
  fix: Fix | null;
}

export interface Verdict {
  contrast: ContrastBand;
  issues: Issue[];
  /** The issues that are about one piece, outside in; the rest are about pieces together. */
  points: Point[];
  /** Each point's fix, then `together`. */
  fixes: Fix[];
  /** Every single fix at once, one change per slot, when there are several. */
  together: Fix | null;
}

const RULE_BY_ID = new Map([...GATES, ...SCORE_TERMS].map((r) => [r.id, r]));
const issueOf = (ruleId: string, kind: Issue['kind'], note: string): Issue => {
  const school = RULE_BY_ID.get(ruleId)?.school ?? 'heuristic';
  return { ruleId, kind, note, school, source: sourceLine(ruleId, school) };
};

export function issuesOf(ids: OutfitIds, ctx: EvalContext): Issue[] {
  const o = resolve(ids);
  const gates = GATES.map((g) => g.evaluate(o, ctx))
    .filter((r) => !r.pass)
    .map((r) => issueOf(r.ruleId, 'gate', r.note ?? ''));
  const penalties = scoreOutfit(o, ctx)
    // A term without a note only ranks (the event's leans): nothing to tell the visitor.
    .terms.filter((t) => t.score <= LARGE_PENALTY && t.note)
    .sort((a, b) => a.score - b.score)
    .map((t) => issueOf(t.ruleId, 'penalty', t.note ?? ''));
  return [...gates, ...penalties];
}

/**
 * What to say about an outfit the visitor put together on the result: nothing if the app could have
 * suggested it, since it would be odd to question our own suggestions; otherwise what Check says.
 * A colour they asked to avoid, or a jacket they said they didn't want, is theirs to put on.
 */
export function objections(ids: OutfitIds, ctx: EvalContext): Issue[] {
  const o = resolve(ids);
  const prefs = prefsOf(ctx);
  const jacket = prefs.jacket === 'none' && !o.layer ? 'none' : 'either';
  const free: EvalContext = { ...ctx, prefs: { ...prefs, avoid: [], jacket } };
  const ours =
    GATES.every((g) => g.evaluate(o, ctx).pass) &&
    ALL_SLOTS.every((slot) => suggestable(slot, undefined, o[slot], free));
  return ours ? [] : issuesOf(ids, ctx);
}

const OUTSIDE = GATES.find((g) => g.id === 'outside-event');
const outside = (p: Piece, ctx: EvalContext): boolean =>
  !!OUTSIDE?.perPiece && OUTSIDE.perPiece.value(p, ctx) !== 0;

const R10 = 'R10-black-with-country';
const WHITE_JACKET = 'event-white-jacket';

/** The rule that says the garment is wrong here, if any: its formality, the event or the weather. */
const wrongHere = (p: Piece, ctx: EvalContext): string | null => {
  if (outside(p, ctx)) return 'outside-event';
  if (leanOf(p, ctx) === 'never') return 'event-out-of-place';
  return weatherLean(p, ctx) === 'never' ? 'weather-out-of-season' : null;
};

const withPiece = (ids: OutfitIds, slot: SlotRead, piece: PieceIds): OutfitIds => ({
  ...ids,
  [slot]: piece,
});

/** Clears what it targets and adds no issue the outfit didn't already have. */
function holds(
  fix: OutfitIds,
  before: readonly Issue[],
  ctx: EvalContext,
  clears: (after: Issue[]) => boolean,
): boolean {
  const after = issuesOf(fix, ctx);
  const had = new Set(before.map((i) => i.ruleId));
  return after.every((i) => had.has(i.ruleId)) && clears(after);
}

/** The nearest garment in the slot that fits the event: your colour if it's suggested, else its first usual one. */
function eventFix(ids: OutfitIds, slot: SlotRead, p: Piece, before: Issue[], ctx: EvalContext) {
  const target = OCCASIONS[ctx.occasion].target;
  if (target === null || coveredSlots(p.garment).length > 1) return null; // a suit is two pieces
  const candidates = GARMENTS.filter((g) => g.slot === slot && coveredSlots(g).length === 1)
    .map((g, order) => {
      const own = suggestedColors(g).includes(p.color.id as ColorId);
      const color = own ? (p.color.id as ColorId) : g.colors[0];
      return { g, color, own, order };
    })
    .filter(({ g, color }) => {
      if (!color || g.id === p.garment.id) return false;
      const range = pieceRange(resolve(withPiece(ids, slot, [g.id, color]))[slot] ?? p);
      return range.min <= target && target <= range.max;
    })
    .sort((a, b) => {
      const mid = (x: typeof a) => Math.abs((x.g.formality.min + x.g.formality.max) / 2 - target);
      return Number(b.own) - Number(a.own) || mid(a) - mid(b) || a.order - b.order;
    });
  for (const { g, color } of candidates) {
    const piece: PieceIds = [g.id, color ?? ''];
    const outfit = withPiece(ids, slot, piece);
    const fits = () => {
      const q = resolve(outfit)[slot];
      return !!q && !wrongHere(q, ctx);
    };
    if (holds(outfit, before, ctx, fits)) return { slot, piece };
  }
  return null;
}

/** The same garment in the first of these colours it comes in that clears the rule. */
function recolourFix(
  ids: OutfitIds,
  slot: SlotRead,
  p: Piece,
  colours: readonly ColorId[],
  resolves: string,
  before: readonly Issue[],
  ctx: EvalContext,
): Single | null {
  for (const color of colours.filter((c) => suggestedColors(p.garment).includes(c))) {
    const piece: PieceIds = [p.garment.id, color];
    const clears = (after: Issue[]) => after.every((i) => i.ruleId !== resolves);
    if (holds(withPiece(ids, slot, piece), before, ctx, clears)) return { slot, piece, resolves };
  }
  return null;
}

interface Single {
  slot: SlotRead;
  piece: PieceIds;
  resolves: string;
}

/**
 * The single fixes made together, one change per slot. Where two meet in a slot (shoes outside
 * the event and black with country colours), the replacement shoe in its own colour, else in the
 * first brown that clears both.
 */
function combine(
  singles: readonly Single[],
  ids: OutfitIds,
  ok: (outfit: OutfitIds) => boolean,
): Pick<Fix, 'changes' | 'outfit'> | null {
  const bySlot = new Map<SlotRead, PieceIds[]>();
  for (const { slot, piece } of singles) {
    const had = bySlot.get(slot);
    if (!had) {
      bySlot.set(slot, [piece]);
      continue;
    }
    // The other change here is a recolour; the replacement garment takes it.
    const replacement = had[0]?.[0] === ids[slot]?.[0] ? piece : had[0];
    if (!replacement) return null;
    const garment = GARMENTS.find((g) => g.id === replacement[0]);
    const browns = garment ? BROWNS.filter((c) => suggestedColors(garment).includes(c)) : [];
    bySlot.set(slot, [replacement, ...browns.map((c): PieceIds => [replacement[0], c])]);
  }
  // Every way to pick one option per slot, in order (only a slot two fixes met has more than one).
  let combos: Fix['changes'][] = [[]];
  for (const [slot, options] of bySlot) {
    combos = combos.flatMap((changes) => options.map((p) => [...changes, { slot, ids: p }]));
  }
  for (const changes of combos) {
    const outfit = changes.reduce((acc, c) => withPiece(acc, c.slot, c.ids), ids);
    if (ok(outfit)) return { changes, outfit };
  }
  return null;
}

export function checkOutfit(ids: OutfitIds, ctx: EvalContext): Verdict {
  const o = resolve(ids);
  const issues = issuesOf(ids, ctx);
  const singles: Single[] = [];
  const wrong: { slot: SlotRead; rule: string }[] = [];

  for (const slot of ['layer', 'top', 'bottom', 'footwear'] as const) {
    const p = o[slot];
    if (!p || (slot === 'bottom' && o.layer?.garment === p.garment)) continue;
    const resolves = wrongHere(p, ctx);
    if (!resolves) continue;
    wrong.push({ slot, rule: resolves });
    const fix = eventFix(ids, slot, p, issues, ctx);
    if (fix) singles.push({ ...fix, resolves });
  }

  const recolours: (Single | null)[] = [];
  if (issues.some((i) => i.ruleId === R10))
    recolours.push(recolourFix(ids, 'footwear', o.footwear, BROWNS, R10, issues, ctx));
  if (o.layer && colourLeanOf(o.layer, ctx) === 'never') {
    const usual = o.layer.garment.colors;
    recolours.push(recolourFix(ids, 'layer', o.layer, usual, WHITE_JACKET, issues, ctx));
  }
  for (const fix of recolours) {
    if (!fix) continue;
    singles.push(fix);
    wrong.push({ slot: fix.slot, rule: fix.resolves });
  }

  const fixOf = (made: Pick<Fix, 'changes' | 'outfit'>, resolves: string[]): Fix => ({
    ...made,
    resolves,
    clean: issuesOf(made.outfit, ctx).length === 0,
  });
  const points = wrong.map(({ slot, rule }): Point => {
    const p = o[slot];
    // A rule's own note covers every piece it found, so ask it about this one.
    const own = p && RULE_BY_ID.get(rule)?.perPiece?.note?.(p, ctx);
    const single = singles.find((s) => s.slot === slot && s.resolves === rule);
    return {
      slot,
      ruleId: rule,
      note: own ?? issues.find((i) => i.ruleId === rule)?.note ?? '',
      fix: single
        ? fixOf(
            {
              changes: [{ slot, ids: single.piece }],
              outfit: withPiece(ids, slot, single.piece),
            },
            [rule],
          )
        : null,
    };
  });

  let together: Fix | null = null;
  if (singles.length > 1) {
    const targets = new Set(singles.map((s) => s.resolves));
    const clears = (after: Issue[]) => after.every((i) => !targets.has(i.ruleId));
    const combined = combine(singles, ids, (outfit) => holds(outfit, issues, ctx, clears));
    together = combined && fixOf(combined, [...targets]);
  }
  const fixes = [...points.map((p) => p.fix), together].filter((fix) => fix !== null);
  return { contrast: contrastBand(o.top.color, o.bottom.color), issues, points, fixes, together };
}
