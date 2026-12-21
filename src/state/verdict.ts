/**
 * What Check my outfit says (canvas KV7): how many things to look at, which piece each is about, and
 * the change that settles it. Pure, so the words are tested without a browser.
 */
import type { Oklch } from '../color/convert';
import { lowerName } from '../data/wording';
import type { Fix, Issue, Verdict } from '../engine/check';
import { resolve, type OutfitIds } from '../engine/resolve';
import { pieceName, type SlotRead } from '../engine/rules';
import type { Mine } from './pieces';
import { rowsOf, type Row } from './suggestion';

/** A change on offer, as its button says it. */
export interface Offer {
  fix: Fix;
  /** "Put on tobacco", or "Put on mid grey formal trousers" for another garment. */
  label: string;
  color: Oklch | null;
}

export interface VerdictRow extends Row {
  /** "Black leather reads business while olive reads country; …" */
  notes: string[];
  /** The changes that settle them; none when no small one does. */
  offers: Offer[];
}

export interface VerdictView {
  /** The pieces outside in, each with what there is to say about it. */
  rows: VerdictRow[];
  /** What is said of the outfit as a whole, since it belongs to no one piece. */
  whole: Issue[];
  /** How many things are said, on the rows and of the whole. */
  things: number;
  /** "Change the shoes and it works." */
  lead: string;
  /** What the figure compares yours with: the change that settles everything, else the first. */
  compare: Fix | null;
  /** Every change at once, when there are several. */
  all: { fix: Fix; label: string } | null;
}

const OUTSIDE_IN: readonly SlotRead[] = ['layer', 'top', 'bottom', 'footwear'];
const listed = (words: readonly string[]): string =>
  words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1) ?? ''}`;

/** What a change puts on: "tobacco" when only the colour changes, else the whole piece. */
export function changeName(from: OutfitIds, fix: Fix): string {
  const after = resolve(fix.outfit);
  return listed(
    fix.changes.flatMap(({ slot, ids }) => {
      const p = after[slot];
      if (!p) return [];
      if (ids[0] === from[slot]?.[0]) return [p.color.name.toLowerCase()];
      return [pieceName(p, { plural: slot === 'footwear' })];
    }),
  );
}

/** Said of the outfit, but about the jacket it lacks, so it belongs on the jacket's row. */
const NO_JACKET = 'event-no-jacket';

/** The slots a fix changes, as the visitor would say them: "the shoes", "the chinos". */
function changed(from: OutfitIds, fix: Fix): string {
  const before = resolve(from);
  const slots = OUTSIDE_IN.filter((slot) => fix.changes.some((c) => c.slot === slot));
  const words = slots.flatMap((slot) => {
    if (slot === 'footwear') return ['shoes'];
    const p = before[slot];
    return p ? [lowerName(p.garment)] : [];
  });
  return listed(words);
}

function leadOf(from: OutfitIds, { fixes }: Verdict): string {
  const clean = fixes.find((f) => f.clean);
  if (clean) return `Change the ${changed(from, clean)} and it works.`;
  if (fixes.length > 0) return 'A small change helps, but doesn’t settle everything.';
  return 'No one small change settles it, so try another piece.';
}

export function verdictView(ids: OutfitIds, verdict: Verdict): VerdictView {
  const { issues, points, fixes, together } = verdict;
  // Two points about one piece are settled by one change to it, offered instead of either.
  const several = together && together.changes.length > 1 ? together : null;
  const one = together && !several ? together : null;
  const onPieces = new Set(points.map((p) => p.ruleId));
  const rows = rowsOf(resolve(ids)).map((row) => {
    const mine = points.filter((p) => p.slot === row.slot);
    const missing =
      row.slot === 'layer' && !row.color ? issues.filter((i) => i.ruleId === NO_JACKET) : [];
    const offered = one && mine.length > 1 ? [one] : mine.flatMap((p) => (p.fix ? [p.fix] : []));
    return {
      ...row,
      notes: [...missing, ...mine].map((p) => p.note),
      offers: offered.map((fix) => ({
        fix,
        label: `Put on ${changeName(ids, fix)}`,
        color: resolve(fix.outfit)[row.slot]?.color.oklch ?? null,
      })),
    };
  });
  const whole = issues.filter((i) => !onPieces.has(i.ruleId) && i.ruleId !== NO_JACKET);
  const n = several?.changes.length ?? 0;
  return {
    rows,
    whole,
    things: whole.length + rows.reduce((sum, row) => sum + row.notes.length, 0),
    lead: leadOf(ids, verdict),
    compare: fixes.find((f) => f.clean) ?? fixes[0] ?? null,
    all: several
      ? { fix: several, label: n === 2 ? 'Make both changes' : `Make all ${String(n)} changes` }
      : null,
  };
}

/** The visitor's pieces with a fix on. */
export const withFix = (mine: Mine, fix: Fix): Mine => ({
  ...mine,
  ...Object.fromEntries(fix.changes.map(({ slot, ids }) => [slot, ids])),
});
