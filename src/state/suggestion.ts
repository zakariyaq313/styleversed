/**
 * What the result screen says and does (canvas R3, R5–R9): the summary, the reason, the pieces and
 * changing one of them. Pure, so the words are tested without a browser.
 */
import type { Oklch } from '../color/convert';
import type { ColorId } from '../data/colors';
import { GARMENTS, coveredSlots, pickerColors, type GarmentDef } from '../data/garments';
import { EVENT_BY_ID } from '../data/occasions';
import type { Issue } from '../engine/check';
import type { OutfitIds, PieceIds, ResolvedOutfit } from '../engine/resolve';
import { resolve } from '../engine/resolve';
import { capital, pieceName, type SlotRead } from '../engine/rules';
import type { Worn } from '../engine/service';
import { asksTime, type Flow } from './flow';
import { soFar } from './how';

/** The pieces outside in, as the figure shows them (D39). */
const OUTSIDE_IN: readonly SlotRead[] = ['layer', 'top', 'bottom', 'footwear'];
export const SLOT_NAME: Record<SlotRead, string> = {
  layer: 'Jacket',
  top: 'Top',
  bottom: 'Bottom',
  footwear: 'Shoes',
};

const GARMENT_BY_ID: ReadonlyMap<string, GarmentDef> = new Map(GARMENTS.map((g) => [g.id, g]));
const isSuit = (garment: GarmentDef | undefined): boolean =>
  !!garment && garment.slot === 'layer' && coveredSlots(garment).includes('bottom');
const phraseOf = (event: string | null): string =>
  (event ? EVENT_BY_ID.get(event)?.phrase : undefined) ?? '';

/** "Meeting friends · Rugged look · No reds or pinks". */
export const summaryText = ({ event, time, how }: Flow): string =>
  [
    event ? (EVENT_BY_ID.get(event)?.name ?? '') : '',
    ...soFar(how, asksTime(event) ? time : 'any').said,
  ].join(' · ');

/** "Ranking for the office…". */
export const rankingText = (event: string | null): string =>
  `${['Ranking', phraseOf(event)].filter(Boolean).join(' ')}…`;

/** "Easy contrast for meeting friends:" in bold, and the pieces that do it after. */
export function reasonParts(worn: Worn, event: string | null): { lead: string; rest: string } {
  const lead = [worn.effect, phraseOf(event)].filter(Boolean).join(' ');
  return { lead: `${lead}:`, rest: `${worn.detail}.` };
}

const COUNT = [
  'No things',
  'One thing',
  'Two things',
  'Three things',
  'Four things',
  'Five things',
  'Six things',
  'Seven things',
  'Eight things',
  'Nine things',
];
/** "One thing to look at." (canvas KV7). */
export const objectionTitle = (count: number): string =>
  `${COUNT[count] ?? `${String(count)} things`} to look at.`;

const nameIn = (o: ResolvedOutfit, slot: SlotRead): string | null => {
  const p = o[slot];
  return p && pieceName(p, { plural: slot === 'footwear' });
};

export interface Row {
  slot: SlotRead;
  /** "Jacket", "Shoes", or "Suit" when one garment fills two slots. */
  label: string;
  /** "Olive soft blazer", "No jacket". */
  name: string;
  /** null: nothing is worn there. */
  color: Oklch | null;
}

const suitOn = (o: ResolvedOutfit): boolean => !!o.layer && o.layer.garment === o.bottom.garment;

/** The outfit's pieces, outside in; a suit is one row. */
export const rowsOf = (o: ResolvedOutfit): Row[] =>
  OUTSIDE_IN.flatMap((slot) => {
    if (slot === 'bottom' && suitOn(o)) return [];
    return {
      slot,
      label: slot === 'layer' && suitOn(o) ? 'Suit' : SLOT_NAME[slot],
      name: capital(nameIn(o, slot) ?? 'no jacket'),
      color: o[slot]?.color.oklch ?? null,
    };
  });

/** What a screen reader hears when the stage changes. */
export function spoken(worn: Worn, issues: readonly Issue[], place?: string): string {
  const o = resolve(worn.ids);
  const pieces = OUTSIDE_IN.flatMap((slot) =>
    slot === 'bottom' && suitOn(o) ? [] : (nameIn(o, slot) ?? []),
  );
  const title = issues.length > 0 ? objectionTitle(issues.length) : `${worn.strategy.name}:`;
  return [title, `${capital(pieces.join(', '))}.`, place].filter(Boolean).join(' ');
}

export interface Option {
  key: string;
  ids: OutfitIds;
  name: string;
  color: Oklch | null;
  /** In the outfit on the stage now. */
  on: boolean;
}

const pieceKey = (ids: OutfitIds, slot: SlotRead): string => ids[slot]?.join('.') ?? 'none';

/**
 * A piece's options: the one that was on when the list opened, then the engine's, best first. It
 * stays first while the list is open, so choosing another never moves the rows.
 */
export function optionsOf(
  opened: OutfitIds,
  ranked: readonly Worn[],
  slot: SlotRead,
  now: OutfitIds,
): Option[] {
  const first = pieceKey(opened, slot);
  const others = ranked.map((r) => r.ids).filter((ids) => pieceKey(ids, slot) !== first);
  return [opened, ...others].map((ids) => {
    const o = resolve(ids);
    return {
      key: pieceKey(ids, slot),
      ids,
      name: capital(nameIn(o, slot) ?? 'no jacket'),
      color: o[slot]?.color.oklch ?? null,
      on: pieceKey(ids, slot) === pieceKey(now, slot),
    };
  });
}

export const garmentsFor = (slot: SlotRead): GarmentDef[] =>
  GARMENTS.filter((g) => g.slot === slot);

/** The trousers a suit leaves behind when its jacket goes: the same colour, worn on their own. */
const SUIT_TROUSERS = 'wool-trousers';

/** The outfit with one piece changed and nothing else (D47). `null`: no jacket. */
export function withPiece(ids: OutfitIds, slot: SlotRead, piece: PieceIds | null): OutfitIds {
  if (slot !== 'layer') return piece ? { ...ids, [slot]: piece } : ids;
  if (piece && isSuit(GARMENT_BY_ID.get(piece[0]))) return { ...ids, layer: piece, bottom: null };
  const left = ids.layer && isSuit(GARMENT_BY_ID.get(ids.layer[0])) ? ids.layer : null;
  return { ...ids, layer: piece, ...(left ? { bottom: [SUIT_TROUSERS, left[1]] } : {}) };
}

/** A garment in the colour the slot has now if it's sold in it, else in its most usual one. */
export function inColour(garment: GarmentDef, now: PieceIds | null): PieceIds {
  const kept = pickerColors(garment).find((id) => id === now?.[1]);
  return [garment.id, kept ?? garment.colors[0] ?? ('navy' satisfies ColorId)];
}

/**
 * Which of the six an outfit came from: the one it shares the most pieces with. For a link to an
 * outfit the visitor changed, so previous and next carry on from the right place.
 */
export function nearestPick(picks: readonly Worn[], ids: OutfitIds | null): number {
  if (!ids) return 0;
  const shared = picks.map(
    (p) => OUTSIDE_IN.filter((slot) => pieceKey(p.ids, slot) === pieceKey(ids, slot)).length,
  );
  return Math.max(0, shared.indexOf(Math.max(...shared)));
}
