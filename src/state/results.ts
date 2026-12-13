/**
 * What the results screen says (CLAUDE.md §2.2–2.3, §8.4), derived from the answers and the
 * engine's replies: the ranking request, the stage line, the alternative cards, the editor rows,
 * the words around See all and the announcement. Pure, so the wording is tested without a browser.
 */
import type { Oklch } from '../color/convert';
import { describeColor } from '../color/describe';
import { COLOR_BY_ID } from '../data/colors';
import { GARMENTS, coveredSlots } from '../data/garments';
import { pairColor } from '../data/lookup';
import { EVENTS, EVENT_BY_ID, OCCASIONS } from '../data/occasions';
import { lowerName } from '../data/wording';
import type { SlotChoice } from '../engine/enumerate';
import type { EmptyReason } from '../engine/empty';
import type { Tags } from '../engine/explain';
import type { ContrastBand } from '../engine/metrics';
import { resolve, type OutfitIds, type Piece, type ResolvedOutfit } from '../engine/resolve';
import { pieceName, type SlotRead } from '../engine/rules';
import type { Ask, Shown } from '../engine/service';
import { judgedColor, type Answers, type PieceChoice, type PieceSlot } from './answers';

const GARMENT_BY_ID = new Map(GARMENTS.map((g) => [g.id, g]));
const isSuit = (choice: PieceChoice | undefined): boolean => {
  const g = choice ? GARMENT_BY_ID.get(choice.garmentId) : undefined;
  return !!g && g.slot === 'layer' && coveredSlots(g).includes('bottom');
};

/** "01", "12", "214": ranks as the design writes them. */
const two = (n: number): string => String(n).padStart(2, '0');

/** "412,345". */
export const countText = (n: number): string => n.toLocaleString('en-GB');

/** The ranking request for the answers, or null when there is nothing to rank (yet). */
export function askOf(a: Answers): Ask | null {
  const event = a.event ? EVENT_BY_ID.get(a.event) : undefined;
  if (!event) return null;
  const ctx = { occasion: event.occasion };
  if (a.path === 'whole') return { path: 'whole', ctx };
  if (a.path !== 'find') return null;
  const chosen: Partial<Record<SlotRead, SlotChoice>> = {};
  for (const [slot, choice] of Object.entries(a.pieces) as [PieceSlot, PieceChoice][]) {
    const colorId = judgedColor(choice.color);
    chosen[slot] = colorId
      ? { garmentId: choice.garmentId, colorId }
      : { garmentId: choice.garmentId };
  }
  return Object.keys(chosen).length ? { path: 'find', chosen, ctx } : null;
}

/** Your own colours (D32), by the slot they show in: a suit's covers its trousers too. */
export function ownColors(a: Answers): Partial<Record<PieceSlot, Oklch>> {
  const out: Partial<Record<PieceSlot, Oklch>> = {};
  for (const [slot, choice] of Object.entries(a.pieces) as [PieceSlot, PieceChoice][]) {
    if (choice.color?.kind !== 'custom') continue;
    out[slot] = choice.color.oklch;
    if (slot === 'layer' && isSuit(choice)) out.bottom = choice.color.oklch;
  }
  return out;
}

const ROUGH_SLOTS: readonly PieceSlot[] = ['top', 'bottom', 'footwear', 'layer'];

/** One muted line when your own colour is far from every named colour (D32, §8.4); else null. */
export function roughNote(a: Answers): string | null {
  for (const slot of ROUGH_SLOTS) {
    const choice = a.pieces[slot];
    const garment = choice ? GARMENT_BY_ID.get(choice.garmentId) : undefined;
    if (garment && choice?.color?.kind === 'custom' && pairColor(choice.color.oklch).rough) {
      return `Your ${lowerName(garment)}’s colour isn’t close to any colour our rules know, so these pairings are approximate.`;
    }
  }
  return null;
}

export function eyebrow(rank: number, size: number): string {
  return `${rank === 0 ? 'BEST MATCH · ' : 'NO. '}${two(rank + 1)} OF ${countText(size)}`;
}

const BAND_TAG: Record<ContrastBand, string> = {
  high: 'HIGH CONTRAST',
  balanced: 'BALANCED',
  soft: 'SOFT CONTRAST',
};

export function tagTexts(tags: Tags): string[] {
  return [BAND_TAG[tags.contrast], `FORMALITY ${String(tags.level)}`];
}

const CARD_SLOTS: readonly PieceSlot[] = ['top', 'bottom', 'footwear', 'layer'];

/** "Mid Grey formal trousers": the colour as the library spells it, the garment in lower case. */
const pieceText = (p: Piece): string => `${p.color.name} ${lowerName(p.garment)}`;

const pieceOf = (o: ResolvedOutfit, slot: PieceSlot): Piece | null =>
  slot === 'bottom' && o.layer?.garment === o.bottom.garment ? null : o[slot];

/**
 * The pieces the app chose, in card order. A piece whose colour you left open counts: its
 * colour was the app's suggestion.
 */
function suggested(o: ResolvedOutfit, a: Answers): { slot: PieceSlot; piece: Piece }[] {
  return CARD_SLOTS.flatMap((slot) => {
    const piece = pieceOf(o, slot);
    const mine = a.pieces[slot];
    return piece && !mine?.color ? [{ slot, piece }] : [];
  });
}

export interface AltCard {
  rank: number;
  ids: OutfitIds;
  key: string;
  /** The pieces that differ, or "Your pieces as they are". */
  name: string;
  /** "02 · Denim Anchor", with "· on stage" when it is. */
  sub: string;
  onStage: boolean;
}

/**
 * The first screen's cards. A piece that is the same in every card says nothing about the
 * difference, so the cards leave it out.
 */
export function altCards(picks: readonly Shown[], a: Answers, stageRank: number | null): AltCard[] {
  const outfits = picks.map((p) => resolve(p.ids));
  const same = CARD_SLOTS.filter((slot) => {
    const keys = outfits.map((o) => {
      const p = pieceOf(o, slot);
      return p ? `${p.garment.id}.${p.color.id}` : 'none';
    });
    return keys.every((k) => k === keys[0]);
  });
  return picks.map((p, i) => {
    const o = outfits[i] ?? resolve(p.ids);
    const parts = suggested(o, a)
      .filter(({ slot }) => !same.includes(slot))
      .map(({ piece }) => pieceText(piece));
    const name = parts.join(', ') || 'Your pieces as they are';
    const onStage = p.rank === stageRank;
    return {
      rank: p.rank,
      ids: p.ids,
      key: p.key,
      name,
      sub: `${two(p.rank + 1)} · ${p.strategy.name}${onStage ? ' · on stage' : ''}`,
      onStage,
    };
  });
}

/** See all's line under each name: every piece the app chose. */
export function suggestedText(o: ResolvedOutfit, a: Answers): string {
  return suggested(o, a)
    .map(({ piece }) => pieceText(piece))
    .join(', ');
}

export interface EditorRow {
  slot: PieceSlot;
  /** "Top · Yours", "Bottom · Suggested", "Jacket · optional". */
  tag: string;
  mine: boolean;
  text: string;
  /** The chip's colour: your own where you picked one; null for no jacket. */
  color: Oklch | null;
}

const ROW_LABEL: Record<PieceSlot, string> = {
  top: 'Top',
  bottom: 'Bottom',
  footwear: 'Shoes',
  layer: 'Jacket',
};

/** The editor's rows: top, bottom, shoes, jacket; a suit is one row, after the top. */
export function editorRows(o: ResolvedOutfit, a: Answers): EditorRow[] {
  const own = ownColors(a);
  const suit = !!o.layer && o.layer.garment === o.bottom.garment;
  const rows = CARD_SLOTS.flatMap((slot): EditorRow[] => {
    if (slot === 'bottom' && suit) return [];
    const piece = o[slot];
    const label = slot === 'layer' && suit ? 'Suit' : ROW_LABEL[slot];
    if (!piece) {
      return [{ slot, tag: `${label} · optional`, mine: false, text: 'No jacket', color: null }];
    }
    const mine = !!a.pieces[slot];
    const mineColor = own[slot];
    const colour = mineColor ? `Your colour (${describeColor(mineColor)})` : piece.color.name;
    return [
      {
        slot,
        tag: `${label} · ${mine ? 'Yours' : 'Suggested'}`,
        mine,
        text: `${piece.garment.name} · ${colour}`,
        color: mineColor ?? piece.color.oklch,
      },
    ];
  });
  if (suit)
    rows.splice(
      1,
      0,
      ...rows.splice(
        rows.findIndex((r) => r.slot === 'layer'),
        1,
      ),
    );
  return rows;
}

const POSSESSIVE: Record<PieceSlot, string> = {
  top: 'top’s',
  bottom: 'bottom’s',
  footwear: 'shoes’',
  layer: 'jacket’s',
};

/** Why nothing fits, as the one choice to loosen (CLAUDE.md §7.9). */
export function emptyText(empty: EmptyReason | null): string {
  const release = empty?.release;
  if (!release) return 'Try a different piece, or a different event.';
  const { slot } = release;
  const fit = `${countText(release.restores)} outfits fit.`;
  return release.what === 'colour'
    ? `Leave your ${POSSESSIVE[slot]} colour open and ${fit}`
    : `Leave out your ${ROW_LABEL[slot].toLowerCase()} and ${fit}`;
}

/** See all's line under the title: what the list is for. */
export function forText(a: Answers): string {
  const event = a.event && a.event !== 'none' ? EVENT_BY_ID.get(a.event) : undefined;
  const at = event ? ` at ${event.name}` : '';
  const mine = CARD_SLOTS.flatMap((slot) => {
    const choice = a.pieces[slot];
    const garment = choice ? GARMENT_BY_ID.get(choice.garmentId) : undefined;
    if (!choice || !garment) return [];
    const c = choice.color;
    if (!c) return [lowerName(garment)];
    const colour =
      c.kind === 'custom' ? describeColor(c.oklch) : (COLOR_BY_ID.get(c.id)?.name ?? '');
    return [`${colour} ${lowerName(garment)}`];
  });
  if (a.path === 'whole' || !mine.length) return event ? `For ${event.name}.` : 'For any occasion.';
  return `For your ${mine.join(' and ')}${at}.`;
}

export function shownText(shown: number, total: number, band: ContrastBand | null): string {
  if (!band) return `Showing ${countText(shown)} of ${countText(total)}`;
  return `Showing ${countText(shown)} ${band === 'balanced' ? 'balanced' : `${band}-contrast`} outfits`;
}

/** "Colour Pop: coral formal shirt, sand chinos, chocolate open formal lace-ups. 5 alternatives." */
export function announcement(best: Shown, alternatives: number): string {
  const o = resolve(best.ids);
  const suit = !!o.layer && o.layer.garment === o.bottom.garment;
  const order = [
    o.top,
    suit && o.layer ? o.layer : o.bottom,
    o.footwear,
    ...(o.layer && !suit ? [o.layer] : []),
  ];
  const pieces = order.map((p) => pieceName(p, { plural: p === o.footwear }));
  const alts = alternatives === 1 ? '1 alternative' : `${String(alternatives)} alternatives`;
  return `${best.strategy.name}: ${pieces.join(', ')}. ${alts}.`;
}

export interface EventOption {
  value: string;
  text: string;
}

/** The editor's event select: each event with its level, "No particular event" alone. */
export function eventOptions(): EventOption[] {
  return EVENTS.map((e) => ({
    value: e.id,
    text: e.occasion === 'any' ? e.name : `${e.name} · ${OCCASIONS[e.occasion].name}`,
  }));
}
