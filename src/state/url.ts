/**
 * Share links (CLAUDE.md §10): the answers and the outfit on stage, not a seed, so a link keeps
 * opening the same outfit after the rules change. Decoding never throws: a link it can't read
 * opens the start, and `ok: false` tells the app to say so.
 */
import { z } from 'zod';
import { oklchToSrgb, srgbToHex, srgbToOklch, hexToSrgb, type Oklch } from '../color/convert';
import { resolveColorName, type ColorId } from '../data/colors';
import { GARMENTS, coveredSlots } from '../data/garments';
import { EVENT_BY_ID } from '../data/occasions';
import type { OutfitIds, PieceIds } from '../engine/resolve';
import type { StyleOptions } from '../engine/rules';
import {
  INITIAL_ANSWERS,
  judgedColor,
  stepsFor,
  type Answers,
  type Path,
  type PieceChoice,
  type PieceSlot,
} from './answers';

export interface Shared {
  answers: Answers;
  /** The outfit on stage (on the check path, the user's own); null on a step. */
  stage: OutfitIds | null;
}

export interface Decoded {
  /** False when the link couldn't be read: `shared` is then the fresh start. */
  ok: boolean;
  shared: Shared;
}

const SLOTS: readonly PieceSlot[] = ['layer', 'top', 'bottom', 'footwear'];
const PATH_CODE: Record<Path, string> = { find: 'f', check: 'c', whole: 'w' };
const CODE_PATH: Record<string, Path> = { f: 'find', c: 'check', w: 'whole' };
const GARMENT_BY_ID = new Map(GARMENTS.map((g) => [g.id, g]));
const isSuit = (garmentId: string): boolean => {
  const g = GARMENT_BY_ID.get(garmentId);
  return !!g && g.slot === 'layer' && coveredSlots(g).includes('bottom');
};

const garmentBit = (i: number) => 1 << (2 * i);
const colourBit = (i: number) => 1 << (2 * i + 1);

/** Your own colour as the sRGB code it is shown as (gamut-mapped when chosen). */
const hexOf = (oklch: Oklch): string => srgbToHex(oklchToSrgb(oklch)).slice(1);
/** Not rounded: rounding can move a channel one step, and the link would drift on re-share. */
const oklchOf = (hex: string): Oklch => srgbToOklch(hexToSrgb(`#${hex}`));

export function encodeUrl({ answers, stage }: Shared): string {
  const options = answers.style;
  const params: [string, string][] = [['v', '1']];
  if (answers.path) params.push(['pa', PATH_CODE[answers.path]]);
  if (answers.event) params.push(['ev', answers.event]);
  if (stage) {
    let pins = 0;
    const parts: string[] = [];
    SLOTS.forEach((slot, i) => {
      const piece = stage[slot];
      const chosen = answers.pieces[slot];
      if (chosen) pins |= garmentBit(i) | (chosen.color ? colourBit(i) : 0);
      if (!piece) {
        if (slot === 'layer') parts.push('layer:none');
        return;
      }
      const own = chosen?.color?.kind === 'custom' ? `.${hexOf(chosen.color.oklch)}` : '';
      parts.push(`${slot}:${piece[0]}.${piece[1]}${own}`);
    });
    params.push(['o', parts.join('~')], ['p', pins.toString(16).padStart(2, '0')]);
  } else {
    // On a step: the pieces chosen so far, a colour only where one was chosen.
    const parts = SLOTS.flatMap((slot) => {
      const chosen = answers.pieces[slot];
      if (!chosen) return [];
      const color = judgedColor(chosen.color);
      const own = chosen.color?.kind === 'custom' ? `.${hexOf(chosen.color.oklch)}` : '';
      return [`${slot}:${chosen.garmentId}${color ? `.${color}${own}` : ''}`];
    });
    if (parts.length > 0) params.push(['c', parts.join('~')]);
  }
  params.push(['sh', options.shoeSchool === 'english' ? 'e' : 'c']);
  if (options.temperatureMatched) params.push(['tm', '1']);
  // Ids, codes and the separators : . ~ are all URL-safe, so nothing needs escaping.
  return `?${params.map(([k, v]) => `${k}=${v}`).join('&')}`;
}

const Params = z.object({
  v: z.literal('1'),
  pa: z.enum(['f', 'c', 'w']).optional(),
  ev: z
    .string()
    .refine((id) => EVENT_BY_ID.has(id))
    .optional(),
  o: z.string().optional(),
  c: z.string().optional(),
  p: z
    .string()
    .regex(/^[0-9a-f]{2}$/)
    .optional(),
  sh: z.enum(['c', 'e']).optional(),
  tm: z.literal('1').optional(),
});

/** `slot:garment.colour`, an own colour's code after it; the colour is optional in `c`. */
const PART = /^(layer|top|bottom|footwear):([a-z-]+)(?:\.([a-z-]+)(?:\.([0-9a-f]{6}))?)?$/;

interface ParsedPiece {
  garmentId: string;
  color: ColorId | null;
  hex?: string;
}

/**
 * `o` (every piece, `layer:none` allowed) or `c` (some pieces, colours optional) per slot, checked
 * against the catalogue; null when anything is off.
 */
function parsePieces(
  text: string,
  { whole }: { whole: boolean },
): Partial<Record<PieceSlot, ParsedPiece | 'none'>> | null {
  const out: Partial<Record<PieceSlot, ParsedPiece | 'none'>> = {};
  for (const part of text.split('~')) {
    if (part === 'layer:none' && whole) {
      if (out.layer) return null;
      out.layer = 'none';
      continue;
    }
    const m = PART.exec(part);
    if (!m) return null;
    const [, slot, garmentId = '', colorName, hex] = m;
    const s = slot as PieceSlot;
    const garment = GARMENT_BY_ID.get(garmentId);
    const color = colorName === undefined ? null : (resolveColorName(colorName) ?? null);
    if (out[s] || garment?.slot !== s) return null;
    if (colorName === undefined ? whole : !color) return null;
    out[s] = { garmentId, color, ...(hex ? { hex } : {}) };
  }
  return out;
}

const idsOfPiece = (x: ParsedPiece | 'none' | undefined): PieceIds | null =>
  x && x !== 'none' && x.color ? [x.garmentId, x.color] : null;

/** A whole outfit's ids; null unless every piece is there, a suit standing in for the bottom. */
function idsOfPieces(pieces: NonNullable<ReturnType<typeof parsePieces>>): OutfitIds | null {
  const { layer } = pieces;
  const top = idsOfPiece(pieces.top);
  const bottom = idsOfPiece(pieces.bottom);
  const footwear = idsOfPiece(pieces.footwear);
  const suit = !!layer && layer !== 'none' && isSuit(layer.garmentId);
  if (!layer || !top || !footwear || (suit ? !!pieces.bottom : !bottom)) return null;
  return { layer: idsOfPiece(layer), top, bottom, footwear };
}

/** An outfit as links write it: "layer:none~top:ocbd.navy~…". An own colour reads as its pair (D52). */
export const writeOutfit = (ids: OutfitIds): string =>
  SLOTS.flatMap((slot) => {
    const piece = ids[slot];
    if (piece) return [`${slot}:${piece[0]}.${piece[1]}`];
    return slot === 'layer' ? ['layer:none'] : [];
  }).join('~');

export function readOutfit(text: string): OutfitIds | null {
  const pieces = parsePieces(text, { whole: true });
  return pieces && idsOfPieces(pieces);
}

/** Some pieces as links write them, each in its colour: "top:ocbd.navy~footwear:derby.black". */
export const writePieces = (pieces: Partial<Record<PieceSlot, PieceIds>>): string =>
  SLOTS.flatMap((slot) => {
    const piece = pieces[slot];
    return piece ? [`${slot}:${piece[0]}.${piece[1]}`] : [];
  }).join('~');

/** Null when any of it can't be read, a colour is missing, or a suit comes with other trousers. */
export function readPieces(text: string): Partial<Record<PieceSlot, PieceIds>> | null {
  const parsed = parsePieces(text, { whole: false });
  if (!parsed) return null;
  const out: Partial<Record<PieceSlot, PieceIds>> = {};
  for (const slot of SLOTS) {
    const ids = idsOfPiece(parsed[slot]);
    if (parsed[slot] && !ids) return null;
    if (ids) out[slot] = ids;
  }
  return out.layer && isSuit(out.layer[0]) && out.bottom ? null : out;
}

const choiceOf = (piece: ParsedPiece, withColour: boolean): PieceChoice => ({
  garmentId: piece.garmentId,
  color:
    !withColour || !piece.color
      ? null
      : piece.hex
        ? { kind: 'custom', oklch: oklchOf(piece.hex), pairedAs: piece.color }
        : { kind: 'library', id: piece.color },
});

/** The keys the app writes: a query with none of them (a tracking tag, say) is a plain visit. */
const APP_KEYS = Object.keys(Params.shape);

const FRESH: Shared = { answers: INITIAL_ANSWERS, stage: null };
const fail: Decoded = { ok: false, shared: FRESH };

export function decodeUrl(search: string): Decoded {
  const raw = Object.fromEntries(new URLSearchParams(search));
  if (!APP_KEYS.some((k) => k in raw)) return { ok: true, shared: FRESH };
  const parsed = Params.safeParse(raw);
  if (!parsed.success) return fail;
  const { pa, ev, o, c, p, sh, tm } = parsed.data;
  const path = pa ? (CODE_PATH[pa] ?? null) : null;
  const event = ev ?? null;
  const options: StyleOptions = {
    shoeSchool: sh === 'e' ? 'english' : 'continental',
    temperatureMatched: tm === '1',
  };

  if (o === undefined) {
    if (p !== undefined) return fail;
    // The first unanswered step, or the path's last.
    const steps = stepsFor(path);
    const step = !path ? 'path' : !event ? 'event' : (steps[steps.length - 1] ?? 'path');
    const pieces: Answers['pieces'] = {};
    if (c !== undefined) {
      const parsedPieces = step === 'pieces' ? parsePieces(c, { whole: false }) : null;
      if (!parsedPieces) return fail;
      for (const slot of SLOTS) {
        const piece = parsedPieces[slot];
        if (piece && piece !== 'none') pieces[slot] = choiceOf(piece, true);
      }
      const layer = pieces.layer;
      if (layer && isSuit(layer.garmentId) && pieces.bottom) return fail;
    }
    const answers: Answers = {
      ...INITIAL_ANSWERS,
      step,
      path,
      event,
      pieces,
      jacket: !!pieces.layer,
      style: options,
    };
    return { ok: true, shared: { answers, stage: null } };
  }

  if (c !== undefined || !path || !event || p === undefined) return fail;
  const pieces = parsePieces(o, { whole: true });
  if (!pieces) return fail;
  const stage = idsOfPieces(pieces);
  if (!stage) return fail;

  const pins = parseInt(p, 16);
  const chosen: Answers['pieces'] = {};
  for (const [i, slot] of SLOTS.entries()) {
    const piece = pieces[slot];
    const g = (pins & garmentBit(i)) !== 0;
    const colour = (pins & colourBit(i)) !== 0;
    const present = !!piece && piece !== 'none';
    if ((colour && !g) || (g && !present)) return fail;
    if (present && piece.hex && !colour) return fail;
    if (path === 'check' && present !== g) return fail;
    if (path === 'check' && present && !colour) return fail;
    if (!g || !present) continue;
    chosen[slot] = choiceOf(piece, colour);
  }
  const anyChosen = Object.keys(chosen).length > 0;
  if (path === 'find' ? !anyChosen : path === 'whole' ? anyChosen : false) return fail;

  return {
    ok: true,
    shared: {
      answers: {
        step: 'results',
        path,
        event,
        pieces: chosen,
        jacket: !!chosen.layer,
        style: options,
      },
      stage,
    },
  };
}
