/**
 * What Check my outfit says (canvas KV7): how many things to look at, which piece each is about, and
 * the change that settles it. Pure, so the words are tested without a browser.
 */
import type { Oklch } from '../color/convert';
import { EVENT_BY_ID } from '../data/occasions';
import { lowerName } from '../data/wording';
import type { Fix, Issue, Verdict } from '../engine/check';
import type { Odds } from '../engine/odds';
import { resolve, type OutfitIds } from '../engine/resolve';
import { pieceName, type SlotRead } from '../engine/rules';
import { listed, type Mine } from './pieces';
import { faultWords, type FaultWords } from './stuck';
import { objectionTitle, rowsOf, type Row } from './suggestion';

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
  /** "Not for the office.", "One thing to look at."; null when the outfit works. */
  title: string | null;
  /** The same in fewer words, by the figure. */
  stamp: string | null;
  /** The pieces outside in, each with what there is to say about it. */
  rows: VerdictRow[];
  /** What is said of the outfit as a whole, since it belongs to no one piece. */
  whole: Issue[];
  /** "Change the shoes and it works." */
  lead: string;
  /** What the figure compares yours with: the change that settles everything, else the first. */
  compare: Fix | null;
  /** Every change at once, when there are several. */
  all: { fix: Fix; label: string } | null;
  /** Where the outfit would do, when the event is what's wrong. */
  events: { id: string; name: string }[];
}

const OUTSIDE_IN: readonly SlotRead[] = ['layer', 'top', 'bottom', 'footwear'];

/** What a change puts on: "tobacco" when only the colour changes, else the whole piece. */
export function changeName(from: OutfitIds, fix: Fix): string {
  const after = resolve(fix.outfit);
  const on = fix.changes.flatMap(({ slot, ids }) => {
    const p = after[slot];
    if (!p) return [];
    if (ids[0] === from[slot]?.[0]) return [p.color.name.toLowerCase()];
    return [pieceName(p, { plural: slot === 'footwear' })];
  });
  return listed(from.layer && !after.layer ? [...on, 'no jacket'] : on);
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

/** "Make both changes". */
const allLabel = (n: number): string =>
  n === 2 ? 'Make both changes' : `Make all ${String(n)} changes`;

const STAMP = { casual: 'Too casual.', dressy: 'Too dressed-up.', 'out-of-place': 'Out of place.' };

/** The big problem in a title and a sentence. */
export function oddsWords(
  ids: OutfitIds,
  event: string,
  faults: Odds['faults'],
): FaultWords & { title: string } {
  const words = faultWords(wearing(ids), event, faults);
  return { ...words, title: words.where ? `Not ${words.where}.` : 'These don’t go together.' };
}

/**
 * The pieces the event rules out, or else the ones that clash, and nothing else: while the outfit
 * is wrong for where it's going, what colour goes with what isn't worth saying (D76).
 */
export function oddsView(
  ids: OutfitIds,
  event: string,
  { issues }: Pick<Verdict, 'issues'>,
  { faults, fix, events }: Odds,
): VerdictView {
  const { title, where, lead, noteOf } = oddsWords(ids, event, faults);
  const kinds = new Set(faults.flatMap((f) => (f.kind === 'clash' ? [] : [f.kind])));
  const [kind] = kinds;
  const after = resolve(fix.outfit);
  // One change to one piece is offered on it; anything more goes below. Taking a jacket off counts.
  const off = !!ids.layer && !fix.outfit.layer;
  const n = fix.changes.length + Number(off);
  const one = off ? 'Take it off' : `Put on ${changeName(ids, fix)}`;
  const below = n > 1 || faults.length > 1;
  const rows = rowsOf(resolve(ids)).map((row): VerdictRow => {
    const fault = faults.find((f) => f.slot === row.slot);
    const missing = row.slot === 'layer' && !row.color && fix.outfit.layer;
    return {
      ...row,
      notes: fault
        ? [noteOf(fault)]
        : missing
          ? issues.filter((i) => i.ruleId === NO_JACKET).map((i) => i.note)
          : [],
      offers:
        fault && !below
          ? [
              {
                fix,
                label: one,
                color: after[row.slot]?.color.oklch ?? null,
              },
            ]
          : [],
    };
  });
  return {
    title,
    stamp: !where ? 'A clash.' : kind && kinds.size === 1 ? STAMP[kind] : 'Not quite.',
    rows,
    whole: [],
    lead,
    compare: fix,
    all: below ? { fix, label: n === 1 ? one : allLabel(n) } : null,
    events: events.map((id) => ({ id, name: EVENT_BY_ID.get(id)?.name ?? '' })),
  };
}

/** The details, once the event and the pieces agree. */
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
  const things = whole.length + rows.reduce((sum, row) => sum + row.notes.length, 0);
  const title = things > 0 ? objectionTitle(things) : null;
  return {
    title,
    stamp: title?.replace(' to look at', '') ?? null,
    rows,
    whole,
    lead: leadOf(ids, verdict),
    compare: fixes.find((f) => f.clean) ?? fixes[0] ?? null,
    all: several ? { fix: several, label: allLabel(several.changes.length) } : null,
    events: [],
  };
}

/** What is on, as the visitor's pieces. */
export const wearing = (ids: OutfitIds): Mine =>
  Object.fromEntries(Object.entries(ids).filter(([, piece]) => piece !== null));
