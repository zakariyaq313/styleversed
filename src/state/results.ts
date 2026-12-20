/**
 * What the results screen says (CLAUDE.md §2.2–2.3, §8.4), derived from the answers and the
 * engine's replies: the ranking request, the stage line, the alternative cards, the editor rows,
 * the words around See all and the announcement. Pure, so the wording is tested without a browser.
 */
import type { Oklch } from '../color/convert';
import { describeColor } from '../color/describe';
import { COLOR_BY_ID, resolveColorName } from '../data/colors';
import { GARMENTS, coveredSlots } from '../data/garments';
import { pairColor } from '../data/lookup';
import { EVENTS, EVENT_BY_ID, OCCASIONS, windowAt, type EventDef } from '../data/occasions';
import { isPluralName, lowerName } from '../data/wording';
import type { SlotChoice } from '../engine/enumerate';
import type { Fix, Verdict } from '../engine/check';
import type { EmptyReason } from '../engine/empty';
import type { Tags } from '../engine/explain';
import { pieceRange, type ContrastBand } from '../engine/metrics';
import {
  resolve,
  type OutfitIds,
  type Piece,
  type PieceIds,
  type ResolvedOutfit,
} from '../engine/resolve';
import {
  capital,
  DEFAULT_STYLE_OPTIONS,
  pieceName,
  type EvalContext,
  type SlotRead,
} from '../engine/rules';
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

/** The engine's context for the answers: the event and its occasion, and style options if changed. */
export function contextOf(a: Answers): EvalContext | null {
  const event = a.event ? EVENT_BY_ID.get(a.event) : undefined;
  if (!event) return null;
  const style = a.style;
  const usual =
    style.shoeSchool === DEFAULT_STYLE_OPTIONS.shoeSchool &&
    style.temperatureMatched === DEFAULT_STYLE_OPTIONS.temperatureMatched;
  return { occasion: event.occasion, event: event.id, ...(usual ? {} : { options: style }) };
}

/** The ranking request for the answers, or null when there is nothing to rank (yet). */
export function askOf(a: Answers): Ask | null {
  const ctx = contextOf(a);
  if (!ctx) return null;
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

/**
 * The rank line: the stage's place in the list. After a swap the outfit isn't at that place any
 * more, so the line names the outfit it came from instead.
 */
export function eyebrow(rank: number, size: number, swapped = false): string {
  if (swapped) return `YOUR SWAP · FROM NO. ${two(rank + 1)}`;
  return `${rank === 0 ? 'BEST MATCH · ' : 'NO. '}${two(rank + 1)} OF ${countText(size)}`;
}

/** The link back from a swap to the ranked outfit it came from. */
export const backLabel = (rank: number): string => `Back to No. ${two(rank + 1)}`;

/** The rank line while a change is being ranked (shown after 150 ms). */
export function pendingLine(eventId: string | null): string {
  const event = eventId && eventId !== 'none' ? EVENT_BY_ID.get(eventId) : undefined;
  return event ? `RANKING FOR ${event.name.toUpperCase()}…` : 'RANKING…';
}

const BAND_LINE: Record<ContrastBand, string> = {
  high: 'High contrast',
  balanced: 'Balanced contrast',
  soft: 'Soft contrast',
};

/** The rule tags as one quiet line of text (D39): "Balanced contrast · Formality 3 of 5". */
export function tagLine(tags: Tags): string {
  return `${BAND_LINE[tags.contrast]} · Formality ${String(tags.level)} of 5`;
}

const CARD_SLOTS: readonly PieceSlot[] = ['top', 'bottom', 'footwear', 'layer'];

/** The order the cards and the editor name pieces in: outside in, as the figure shows them (D39). */
const OUTSIDE_IN: readonly PieceSlot[] = ['layer', 'top', 'bottom', 'footwear'];

/** "khaki chinos", "tobacco open formal lace-ups": as the reason names them, shoes in the plural. */
const pieceText = (p: Piece): string => pieceName(p, { plural: p.garment.slot === 'footwear' });

const pieceOf = (o: ResolvedOutfit, slot: PieceSlot): Piece | null =>
  slot === 'bottom' && o.layer?.garment === o.bottom.garment ? null : o[slot];

const sameKey = (o: ResolvedOutfit, slot: PieceSlot): string => {
  const p = pieceOf(o, slot);
  return p ? `${p.garment.id}.${p.color.id}` : 'none';
};

/** "a, b and c". */
const and = (parts: readonly string[]): string =>
  parts.length < 2
    ? (parts[0] ?? '')
    : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1) ?? ''}`;

/**
 * The pieces the app chose, outside in. A piece whose colour you left open counts: its colour was
 * the app's suggestion.
 */
function suggested(o: ResolvedOutfit, a: Answers): { slot: PieceSlot; piece: Piece }[] {
  return OUTSIDE_IN.flatMap((slot) => {
    const piece = pieceOf(o, slot);
    const mine = a.pieces[slot];
    return piece && !mine?.color ? [{ slot, piece }] : [];
  });
}

export interface AltCard {
  rank: number;
  ids: OutfitIds;
  key: string;
  /** What differs from the outfit on stage, or every suggested piece on the card on stage. */
  name: string;
  /** "Same khaki chinos": the suggested pieces it shares with the stage, or null. */
  same: string | null;
  /** "02 · Denim Anchor". */
  sub: string;
  onStage: boolean;
}

/**
 * The first screen's cards (D39). Each names what it changes from the outfit on stage, outside in,
 * and puts the pieces it shares on a quiet "Same …" line, so the cards read as differences. The
 * card on stage names every piece the app chose. After a swap no card is on stage, and the cards
 * compare with the swapped outfit.
 */
export function altCards(
  picks: readonly Shown[],
  a: Answers,
  stage: OutfitIds,
  stageRank: number | null,
): AltCard[] {
  const onStage = resolve(stage);
  return picks.map((p) => {
    const o = resolve(p.ids);
    const pieces = suggested(o, a);
    const isStage = p.rank === stageRank;
    const differs = pieces.filter(({ slot }) => sameKey(o, slot) !== sameKey(onStage, slot));
    const shared = pieces.filter((x) => !differs.includes(x));
    const parts = differs.map(({ piece }) => pieceText(piece));
    if (!o.layer && onStage.layer && !a.pieces.layer) parts.unshift('no jacket');
    const named = isStage || parts.length === 0;
    const words = named ? pieces.map(({ piece }) => pieceText(piece)) : parts;
    return {
      rank: p.rank,
      ids: p.ids,
      key: p.key,
      name: capital(words.join(', ')) || 'Your pieces as they are',
      same:
        named || shared.length === 0
          ? null
          : `Same ${and(shared.map(({ piece }) => pieceText(piece)))}`,
      sub: `${two(p.rank + 1)} · ${p.strategy.name}`,
      onStage: isStage,
    };
  });
}

/** See all's line under each name: every piece the app chose, outside in. */
export function suggestedText(o: ResolvedOutfit, a: Answers): string {
  return capital(
    suggested(o, a)
      .map(({ piece }) => pieceText(piece))
      .join(', '),
  );
}

export interface EditorRow {
  slot: PieceSlot;
  /** "Top · Yours", "Bottom · Suggested", "Jacket · optional". */
  tag: string;
  mine: boolean;
  text: string;
  /** The chip's colour: your own where you picked one; null for no jacket. */
  color: Oklch | null;
  /** Change goes back to step 3; Swap and Add open the slot's ranked options. */
  action: 'Change' | 'Swap' | 'Add';
  /** "Shoes", "Suit": what the row is, for the swap list's title. */
  label: string;
  /** The check path while you change a piece: its garment or colour isn't chosen yet. */
  missing: boolean;
}

const ROW_LABEL: Record<PieceSlot, string> = {
  top: 'Top',
  bottom: 'Bottom',
  footwear: 'Shoes',
  layer: 'Jacket',
};

/** The editor's rows, outside in (D39): jacket, top, bottom, shoes; a suit is one row, first. */
export function editorRows(o: ResolvedOutfit, a: Answers): EditorRow[] {
  const own = ownColors(a);
  const suit = !!o.layer && o.layer.garment === o.bottom.garment;
  return OUTSIDE_IN.flatMap((slot): EditorRow[] => {
    if (slot === 'bottom' && suit) return [];
    const piece = o[slot];
    const label = slot === 'layer' && suit ? 'Suit' : ROW_LABEL[slot];
    if (!piece) {
      return [
        {
          slot,
          tag: `${label} · optional`,
          mine: false,
          text: 'No jacket',
          color: null,
          action: 'Add',
          label,
          missing: false,
        },
      ];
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
        action: mine ? 'Change' : 'Swap',
        label,
        missing: false,
      },
    ];
  });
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
/** "Colour Pop: coral dress shirt, sand wool trousers, chocolate Derbies". */
function spoken(shown: Shown): string {
  const o = resolve(shown.ids);
  const suit = !!o.layer && o.layer.garment === o.bottom.garment;
  const order = [
    o.top,
    suit && o.layer ? o.layer : o.bottom,
    o.footwear,
    ...(o.layer && !suit ? [o.layer] : []),
  ];
  const pieces = order.map((p) => pieceName(p, { plural: p === o.footwear }));
  return `${shown.strategy.name}: ${pieces.join(', ')}`;
}

export function announcement(best: Shown, alternatives: number): string {
  const alts = alternatives === 1 ? '1 alternative' : `${String(alternatives)} alternatives`;
  return `${spoken(best)}. ${alts}.`;
}

/** An outfit picked from the alternatives or See all: "No. 07. Balanced Neutrals: …". */
/** The stage's sentence: what the outfit does, the event, then the pieces that do it
 * ("Easy contrast for dinner out: an optic white casual shirt …"). Without an event it reads as the
 * engine wrote it (D39). */
export function stageReason(shown: Shown, eventId: string | null): string {
  const phrase = eventId ? EVENT_BY_ID.get(eventId)?.phrase : null;
  return phrase ? `${shown.effect} ${phrase}: ${shown.detail}.` : shown.reason;
}

export const stageAnnouncement = (shown: Shown, rank: number): string =>
  `No. ${two(rank + 1)}. ${spoken(shown)}.`;

/** What a swap put on stage. */
export const swapAnnouncement = (shown: Shown): string => `${spoken(shown)}.`;

export interface SwapOption {
  key: string;
  /** "Derby · Tobacco", or "No jacket". */
  text: string;
  /** The chip's colour; null for no jacket. */
  color: Oklch | null;
  /** The option already on stage. */
  selected: boolean;
  state: '' | 'On stage' | 'Best';
}

/**
 * A slot's swap list (CLAUDE.md §7.7): each option names the piece it puts in the slot. The one
 * on stage says so; otherwise the first, the best with everything else held, says that.
 */
export function swapOptions(
  rows: readonly Shown[],
  slot: PieceSlot,
  stage: ResolvedOutfit,
): SwapOption[] {
  const now = stage[slot];
  return rows.map((row, i) => {
    const piece = resolve(row.ids)[slot];
    const selected = piece
      ? !!now && now.garment.id === piece.garment.id && now.color.id === piece.color.id
      : !now;
    return {
      key: row.key,
      text: piece ? `${piece.garment.name} · ${piece.color.name}` : 'No jacket',
      color: piece ? piece.color.oklch : null,
      selected,
      state: selected ? 'On stage' : i === 0 ? 'Best' : '',
    };
  });
}

/**
 * The swap list's title: "5 colours · 75 options for the shoes" while the best of each colour is
 * shown, "Best 5 of 23 for the shoes" if colours repeat, "3 options for the jacket" when all are.
 */
export function swapTitle(
  rows: readonly Shown[],
  slot: PieceSlot,
  size: number,
  label: string,
): string {
  const what = label.toLowerCase();
  const shown = rows.length;
  if (size <= shown)
    return `${String(shown)} ${shown === 1 ? 'option' : 'options'} for the ${what}`;
  // The list leads with the best option in each colour (D38); when that is what's shown, say so.
  const colours = new Set(rows.map((r) => r.ids[slot]?.[1] ?? 'none')).size;
  if (colours === shown) {
    return `${String(colours)} ${colours === 1 ? 'colour' : 'colours'} · ${countText(size)} options for the ${what}`;
  }
  return `Best ${String(shown)} of ${countText(size)} for the ${what}`;
}

/** One event in the editor's list, in the shape of the step-3 garment list's options. */
export interface EventOption {
  id: string;
  plain: string;
  /** The level, in the quieter second place; empty for "No particular event". */
  term: string;
  /** What the event is for, as on its step-2 card. */
  tell: string;
  group: string;
}

/** The editor's event list: step 2's events, grouped, each with its level and what it's for. */
export function eventOptions(): EventOption[] {
  return EVENTS.map((e) => ({
    id: e.id,
    plain: e.name,
    term: e.occasion === 'any' ? '' : OCCASIONS[e.occasion].name,
    tell: e.hint,
    group: e.group,
  }));
}

// ---------------------------------------------------------------------------------------------
// The check result (CLAUDE.md §2.4, §7.10): the verdict on the outfit you entered, and its fixes.

/** The outfit you entered on the check path, or null while a piece or colour is missing. */
export function checkIds(a: Answers): OutfitIds | null {
  const piece = (slot: PieceSlot): PieceIds | null => {
    const choice = a.pieces[slot];
    const colorId = choice ? judgedColor(choice.color) : null;
    return choice && colorId ? [choice.garmentId, colorId] : null;
  };
  const top = piece('top');
  const footwear = piece('footwear');
  const layer = piece('layer');
  const suit = isSuit(a.pieces.layer);
  const bottom = suit ? null : piece('bottom');
  if (!top || !footwear || (!suit && !bottom) || (a.pieces.layer && !layer)) return null;
  return { layer, top, bottom, footwear };
}

const CHOOSE: Record<PieceSlot, string> = {
  top: 'Choose a top',
  bottom: 'Choose a bottom',
  footwear: 'Choose shoes',
  layer: 'Choose a jacket',
};

/**
 * The check path's editor rows, read from the pieces you entered rather than the outfit last
 * checked, so a piece you are changing shows what it still needs ("Choose a colour").
 */
export function checkRows(a: Answers): EditorRow[] {
  const own = ownColors(a);
  const suit = isSuit(a.pieces.layer);
  return OUTSIDE_IN.flatMap((slot): EditorRow[] => {
    if (slot === 'bottom' && suit) return [];
    const choice = a.pieces[slot];
    const label = slot === 'layer' && suit ? 'Suit' : ROW_LABEL[slot];
    const row = { slot, tag: `${label} · Yours`, mine: true, action: 'Change' as const, label };
    if (!choice) {
      if (slot === 'layer') {
        return [
          {
            ...row,
            tag: `${label} · optional`,
            mine: false,
            text: 'No jacket',
            color: null,
            action: 'Add',
            missing: false,
          },
        ];
      }
      return [{ ...row, text: CHOOSE[slot], color: null, missing: true }];
    }
    const garment = GARMENT_BY_ID.get(choice.garmentId);
    const mineColor = own[slot];
    const libColor = choice.color?.kind === 'library' ? COLOR_BY_ID.get(choice.color.id) : null;
    const colour = mineColor
      ? `Your colour (${describeColor(mineColor)})`
      : (libColor?.name ?? 'Choose a colour');
    return [
      {
        ...row,
        text: `${garment?.name ?? choice.garmentId} · ${colour}`,
        color: mineColor ?? libColor?.oklch ?? null,
        missing: !mineColor && !libColor,
      },
    ];
  });
}

export interface CheckItem {
  pass: boolean;
  title: string;
  /** One sentence: what we saw. */
  text: string;
  /** The italic line: evidence tier and sources; null for the colours line. */
  source: string | null;
}

export interface CheckView {
  /** "YOUR OUTFIT · CHECKED FOR DINNER OUT". */
  eyebrow: string;
  /** The verdict: "This works", "Two things to look at". */
  title: string;
  reason: string;
  items: CheckItem[];
  /** "Soft contrast": the tag line. */
  tags: string;
  announcement: string;
}

const BAND_WORD: Record<ContrastBand, string> = {
  high: 'high',
  balanced: 'balanced',
  soft: 'soft',
};

const BAND_PAIRING: Record<ContrastBand, string> = {
  high: 'a crisp, deliberate pairing.',
  balanced: 'an easy, balanced pairing.',
  soft: 'a quiet, tonal pairing.',
};

const COUNT_WORDS = ['', 'One thing', 'Two things'];
const verdictTitle = (n: number): string =>
  n === 0 ? 'This works' : `${COUNT_WORDS[n] ?? `${String(n)} things`} to look at`;

/** Issues about how dressed-up the outfit is, not about its colours. */
const FORMALITY_RULES = new Set([
  'outside-event',
  'formality-gap',
  'occasion',
  'suit-at-business-casual',
  'D10-structured-coat-with-sneakers',
  'D10-polo-under-blazer',
  'event-out-of-place',
  'event-no-jacket',
]);
const aboutFormality = (ruleId: string): boolean =>
  FORMALITY_RULES.has(ruleId) || ruleId.startsWith('veto:');

/** A check line's short title. The engine's note, below it, says the rest. */
const ISSUE_TITLE: Record<string, (o: ResolvedOutfit) => string> = {
  'veto:tailoring-with-athletic': () => 'Tailoring with sportswear',
  'veto:dress-shoe-with-lounge': () => 'Dress shoes with joggers',
  'veto:suit-with-canvas-sneaker': () => 'Canvas sneakers with a suit',
  'veto:suit-with-leather-sneaker': () => 'Sneakers with a suit',
  'veto:oxford-with-jeans': () => 'Closed formal lace-ups with jeans',
  'veto:oxford-with-shorts': () => 'Closed formal lace-ups with shorts',
  'veto:derby-with-shorts': () => 'Formal lace-ups with shorts',
  'veto:shorts-with-tailored-jacket': () => 'Shorts with a tailored jacket',
  'veto:overcoat-over-athleisure': () => 'An overcoat over sportswear',
  'veto:three-way-spread': () => 'Three pieces pulling three ways',
  'two-accents': () => 'Two statement colours',
  'three-accents': () => 'Three statement colours',
  'too-few-neutrals': () => 'Too few neutrals',
  'double-denim-gap': () => 'Denim with denim',
  'formality-gap': () => 'Two pieces far apart in formality',
  'brown-with-black-tailoring': () => 'Brown shoes with black tailoring',
  'light-shoe-dark-tailoring': () => 'Light shoes with dark tailoring',
  'rare-colour': () => 'Less common colours',
  'pick-only-colour': () => 'A colour guides rarely suggest',
  'N10-intensity': () => 'Colours of different strength',
  'R1-accent-on-largest': () => 'A statement colour on a big piece',
  'R2-soft-blur': () => 'Top and bottom blur together',
  'R3-temperature': () => 'Warm and cool tones together',
  'R6a-complementary': () => 'Opposite colours together',
  'R8-lighter-shoe': (o) => `Shoes lighter than the ${lowerName(o.bottom.garment)}`,
  'R9-oxblood-with-black': () => 'Oxblood with black',
  'R10-black-with-country': (o) => `Black shoes with ${o.bottom.color.name.toLowerCase()}`,
  'R11-oxblood-with-light-grey': () => 'Oxblood with light grey',
  'R7-light-brown-at-business': () => 'Light brown shoes for business dress',
  'R12-layer-separation': () => 'Jacket and top too alike',
  'R13-accent-layer': () => 'A statement-colour jacket',
  'N1-shirt-lighter-than-jacket': () => 'Shirt too close to the jacket',
  'N3-odd-jacket-matches-trousers': () => 'Jacket too close to the trousers',
  'N7-english-brown': () => 'Brown shoes, by the English school',
  'N7-continental-navy-black': () => 'Black shoes with navy, by the Continental school',
  'D10-structured-coat-with-sneakers': () => 'Sneakers with a structured jacket',
  'D10-polo-under-blazer': () => 'A polo under a tailored jacket',
  'D10-black-shoes-at-smart-casual': () => 'Black shoes at smart casual',
  'suit-at-business-casual': () => 'A full suit for business casual',
  'event-out-of-place': () => 'Out of place at this event',
  'event-no-jacket': () => 'No jacket',
  'weather-garment': () => 'Not made for this weather',
  'weather-suede': () => 'Suede in the rain',
  'weather-soles': () => 'Leather soles in the rain',
  'weather-out-of-season': () => 'Wrong for this weather',
  'weather-no-jacket': () => 'No jacket for this weather',
  'event-white-jacket': (o) =>
    `A ${o.layer ? lowerName(o.layer.garment) : 'jacket'} in white or cream`,
};

/** "The joggers are more casual than Everyday office": the pieces outside the event's window. */
function outsideTitle(o: ResolvedOutfit, { id, occasion, name: eventName }: EventDef): string {
  const window = windowAt(occasion, id);
  const out = OUTSIDE_IN.flatMap((slot) => {
    const p = pieceOf(o, slot);
    if (!p) return [];
    const range = pieceRange(p);
    if (range.max < window[0]) return [{ p, way: 'more casual than' }];
    if (range.min > window[1]) return [{ p, way: 'dressier than' }];
    return [];
  });
  const [one] = out;
  if (!one || out.some((x) => x.way !== one.way)) return `Not quite the level for ${eventName}`;
  const names = out.map((x) => lowerName(x.p.garment));
  const last = names.pop() ?? '';
  const pieces = names.length ? `${names.join(', ')} and ${last}` : last;
  const verb = out.length > 1 || isPluralName(one.p.garment) ? 'are' : 'is';
  return `The ${pieces} ${verb} ${one.way} ${eventName}`;
}

/** A piece's colour in a sentence: its library name, or "your deep red" for your own (D32). */
const colourWord = (p: Piece, own: Oklch | undefined): string =>
  own ? `your ${describeColor(own)}` : p.color.name;

/** The stage's words for a check verdict. `fixed`: a fix you applied led here. */
export function checkView(v: Verdict, o: ResolvedOutfit, a: Answers, fixed: boolean): CheckView {
  const event = a.event ? EVENT_BY_ID.get(a.event) : undefined;
  const any = !event || event.occasion === 'any';
  const eventName = event?.name ?? '';
  const n = v.issues.length;
  const own = ownColors(a);
  const colours: CheckItem = {
    pass: true,
    title: `Colours: ${BAND_WORD[v.contrast]} contrast`,
    text: `${capital(colourWord(o.top, own.top))} over ${colourWord(o.bottom, own.bottom).toLowerCase()} is ${BAND_PAIRING[v.contrast]}`,
    source: null,
  };
  const items = v.issues.map((issue): CheckItem => ({
    pass: false,
    title:
      issue.ruleId === 'outside-event' && event
        ? outsideTitle(o, event)
        : issue.ruleId === 'occasion' && event
          ? `Not quite the level for ${eventName}`
          : (ISSUE_TITLE[issue.ruleId]?.(o) ?? 'Something to look at'),
    text: issue.note,
    source: issue.source,
  }));
  const title = verdictTitle(n);
  const against = any ? 'the rest of the outfit' : eventName;
  let reason: string;
  if (n === 0) {
    reason = `Nothing here pulls against ${against}. ${fixed ? 'That change did it.' : 'Wear it as it is.'}`;
  } else {
    const fixedRules = new Set(v.fixes.flatMap((f) => f.resolves));
    const fixable = v.issues.filter((i) => fixedRules.has(i.ruleId)).length;
    const them = n === 1 ? 'it' : 'them';
    const fix =
      fixable === n
        ? `a small change below fixes ${them}.`
        : fixable > 0
          ? `a small change below fixes ${fixable === 1 ? 'one' : 'some'} of ${them}.`
          : 'no single change fixes this, so try changing a piece.';
    if (!any && v.issues.every((i) => aboutFormality(i.ruleId))) {
      const missing = v.issues.some((i) => i.ruleId === 'event-no-jacket');
      const one = missing ? 'One thing pulls' : 'One piece pulls';
      const pull = n === 1 ? one : n === 2 ? 'Two things pull' : 'A few things pull';
      reason = `The colours sit well together. ${pull} against ${eventName}; ${fix}`;
    } else {
      reason = capital(fix);
    }
  }
  return {
    eyebrow: any ? 'YOUR OUTFIT · CHECKED' : `YOUR OUTFIT · CHECKED FOR ${eventName.toUpperCase()}`,
    title,
    reason,
    items: [colours, ...items],
    tags: BAND_LINE[v.contrast],
    announcement: `${title}.`,
  };
}

export interface FixCard {
  key: string;
  /** "Tobacco leather loafer", "Both changes", "Back to what you had". */
  name: string;
  /** "Fixes the shoes", or the outfit you had. */
  sub: string;
  outfit: OutfitIds;
  /** Fix to apply, or null for the way back. */
  fix: Fix | null;
  back: boolean;
}

const FIX_SUB: Record<string, string> = {
  'outside-event': 'Fixes the formality',
  'R10-black-with-country': 'Fixes the shoes',
};

/** "Ecru T-shirt": the colour as named, the garment as in a sentence. */
const pieceLabel = (p: Piece): string => `${p.color.name} ${lowerName(p.garment)}`;

/**
 * The cards in place of alternatives: each fix by the piece it brings, then all of them together;
 * once a fix is applied, the way back first (the design's *check passing after a fix*).
 */
export function fixCards(v: Verdict, before: Answers | null): FixCard[] {
  const all = new Set(v.issues.map((i) => i.ruleId));
  const cards = v.fixes.map((fix, i): FixCard => {
    const outfit = resolve(fix.outfit);
    const many = fix.changes.length > 1;
    const clearsAll =
      fix.resolves.length >= all.size && [...all].every((r) => fix.resolves.includes(r));
    const name = many
      ? fix.changes.length === 2
        ? 'Both changes'
        : `All ${String(fix.changes.length)} changes`
      : fix.changes
          .map((c) => {
            const p = outfit[c.slot];
            return p ? pieceLabel(p) : '';
          })
          .join(', ');
    const sub = many
      ? clearsAll
        ? 'Fixes everything above'
        : `Fixes ${fix.changes.length === 2 ? 'both' : `all ${String(fix.changes.length)}`}`
      : (FIX_SUB[fix.resolves[0] ?? ''] ?? 'Fixes it');
    return { key: `fix-${String(i)}`, name, sub, outfit: fix.outfit, fix, back: false };
  });
  const had = before ? checkIds(before) : null;
  if (!before || !had) return cards;
  const was = resolve(had);
  const parts = OUTSIDE_IN.slice(1)
    .concat('layer')
    .flatMap((slot) => {
      const p = pieceOf(was, slot);
      return p ? [pieceLabel(p)] : [];
    });
  const back: FixCard = {
    key: 'back',
    name: 'Back to what you had',
    sub: parts.join(', '),
    outfit: had,
    fix: null,
    back: true,
  };
  return [back, ...cards];
}

/** Your answers with a fix's pieces in place; the rest, your own colours included, as they were. */
export function applyFix(a: Answers, fix: Fix): Answers {
  const pieces = { ...a.pieces };
  for (const { slot, ids } of fix.changes) {
    const id = resolveColorName(ids[1]);
    if (id) pieces[slot] = { garmentId: ids[0], color: { kind: 'library', id } };
  }
  return { ...a, pieces };
}
