/**
 * What Nothing fits says (canvas N7, N2b; D75): which of the visitor's pieces is in the way and
 * why, the swap that settles it, and the events that would take them. Pure, so it is tested
 * without a browser.
 */
import type { Oklch } from '../color/convert';
import { EVENT_BY_ID } from '../data/occasions';
import { garmentPhrase, isPluralName, lowerName } from '../data/wording';
import { resolve, type OutfitIds, type Piece } from '../engine/resolve';
import { capital, pieceName, type SlotRead } from '../engine/rules';
import type { Fault, Stuck } from '../engine/stuck';
import { isMine, listed, mineRows, standIn, type Mine } from './pieces';

export interface StuckRow {
  slot: SlotRead;
  label: string;
  /** null: ours to pick. */
  name: string | null;
  color: Oklch | null;
  /** What is wrong with the visitor's piece. */
  note: string | null;
  /** In place of a piece we haven't picked. */
  waits: string | null;
  /** "Change it", "Change them". */
  change: string;
}

export interface StuckView {
  title: string;
  stamp: string;
  lead: string;
  rows: StuckRow[];
  /** The faulty pieces let go, for us to pick instead. */
  swap: { label: string; pieces: Mine };
  events: { id: string; name: string }[];
}

type EventFault = Extract<Fault, { kind: 'casual' | 'dressy' }>;
type Clash = Extract<Fault, { kind: 'clash' }>;
const SLOTS: readonly SlotRead[] = ['layer', 'top', 'bottom', 'footwear'];
const SLOT_WORD: Record<SlotRead, string> = {
  layer: 'jacket',
  top: 'top',
  bottom: 'bottom',
  footwear: 'shoes',
};

const plural = (p: Piece): boolean => p.slot === 'footwear' || isPluralName(p.garment);
const named = (p: Piece): string => pieceName(p, { plural: p.slot === 'footwear' });
/** "for the office". Two events' own phrases don't read well after "Nothing fits" or "too casual". */
const FOR: Record<string, string> = { wedding: 'for a wedding', home: 'for a day at home' };
const atEvent = (event: string): string => FOR[event] ?? EVENT_BY_ID.get(event)?.phrase ?? '';
const tooMuch = (kind: EventFault['kind']): string =>
  kind === 'casual' ? 'too casual' : 'too dressed-up';

export function stuckView(mine: Mine, event: string, { faults, events }: Stuck): StuckView {
  const figure = standIn(mine);
  const pieceAt = (slot: SlotRead): Piece[] => {
    const p = figure[slot];
    return p ? [p] : [];
  };
  const where = atEvent(event);
  const ruledOut = faults.filter((f): f is EventFault => f.kind !== 'clash');
  const slots = faults.map((f) => f.slot);
  const many = slots.length > 1;
  const first = slots[0];

  const noteOf = (fault: Fault): string => {
    if (fault.kind !== 'clash') return capital(`${tooMuch(fault.kind)} ${where}`);
    const [p] = pieceAt(fault.slot);
    const others = listed(fault.with.flatMap(pieceAt).map(named));
    return `${p && plural(p) ? 'Don’t' : 'Doesn’t'} go with your ${others}`;
  };
  const waits = `Our pick, once ${
    many || !first
      ? 'those work'
      : `the ${SLOT_WORD[first]} ${first === 'footwear' ? 'work' : 'works'}`
  }`;
  const them = many || !first || pieceAt(first).some(plural);

  return {
    title: ruledOut.length > 0 ? `Nothing fits ${where}.` : 'These don’t go together.',
    stamp: ruledOut.length > 0 ? `Not ${where}.` : 'A clash.',
    lead: [
      ...(['casual', 'dressy'] as const).flatMap((kind) =>
        eventLead(
          ruledOut.filter((f) => f.kind === kind),
          where,
          pieceAt,
        ),
      ),
      ...new Set(
        faults.filter((f): f is Clash => f.kind === 'clash').map((f) => clashLead(f, pieceAt)),
      ),
    ].join(' '),
    rows: mineRows(mine).map(({ slot, label, piece }) => {
      const fault = faults.find((f) => f.slot === slot);
      const [p] = pieceAt(slot);
      return {
        slot,
        label,
        name: piece?.name ?? null,
        color: p?.color.oklch ?? null,
        note: fault ? noteOf(fault) : null,
        waits: piece ? null : waits,
        change: p && plural(p) ? 'Change them' : 'Change it',
      };
    }),
    swap: {
      label: them ? 'Swap them for me' : 'Swap it for me',
      pieces: Object.fromEntries(
        Object.entries(mine).filter(([slot]) => !slots.includes(slot as SlotRead)),
      ),
    },
    events: events.map((id) => ({ id, name: EVENT_BY_ID.get(id)?.name ?? '' })),
  };
}

/** "A T-shirt is too casual for the office, whatever the colour." */
function eventLead(
  faults: readonly EventFault[],
  where: string,
  pieceAt: (slot: SlotRead) => Piece[],
): string[] {
  const [fault] = faults;
  if (!fault) return [];
  const words = faults.flatMap(({ slot, anyColour }) =>
    pieceAt(slot).map((p) => {
      const garment = slot === 'footwear' ? p.garment.plural : garmentPhrase(p.garment);
      return anyColour ? garment : `${garment} in ${p.color.name.toLowerCase()}`;
    }),
  );
  const alone = faults.length === 1;
  const are = !alone || pieceAt(fault.slot).some(plural) ? 'are' : 'is';
  const always = alone && fault.anyColour ? ', whatever the colour' : '';
  return [`${capital(listed(words))} ${are} ${tooMuch(fault.kind)} ${where}${always}.`];
}

function clashLead(
  { slot, with: others, rule, note }: Clash,
  pieceAt: (slot: SlotRead) => Piece[],
): string {
  const both = SLOTS.filter((s) => s === slot || others.includes(s)).flatMap(pieceAt);
  if (rule === 'formality-gap') {
    const names = both.map(
      (p) => `the ${p.slot === 'footwear' ? p.garment.plural : lowerName(p.garment)}`,
    );
    return `${capital(listed(names))} are too far apart in how dressed-up they are.`;
  }
  return note ?? `${capital(listed(both.map((p) => `the ${named(p)}`)))} don’t go together.`;
}

const withArticle = (p: Piece): string => {
  const name = named(p);
  if (plural(p)) return name;
  return `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name}`;
};

/**
 * "We swapped your navy T-shirt for an ecru casual shirt.", for the outfit on the stage. Null once
 * the visitor is back in their own pieces.
 */
export function swappedText(before: Mine, after: Mine, on: OutfitIds): string | null {
  const was = standIn(before);
  const now = resolve(on);
  const slots = SLOTS.filter((s) => before[s] && !after[s] && !isMine(before, s, on));
  const [slot] = slots;
  const old = slots.flatMap((s) => was[s] ?? []);
  if (!slot) return null;
  const yours = listed(old.map(named));
  if (slots.length > 1) return `We swapped your ${yours}.`;
  // A suit is a jacket and trousers, so what took its place can be two pieces.
  const suit = slot === 'layer' && was.bottom.garment === was.layer?.garment;
  const instead = (suit ? [now.layer, now.bottom] : [now[slot]]).flatMap((p) => p ?? []);
  if (instead.length === 0) return `We left out your ${yours}.`;
  return `We swapped your ${yours} for ${listed(instead.map(withArticle))}.`;
}
