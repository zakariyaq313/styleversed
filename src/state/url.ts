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
import { DEFAULT_STYLE_OPTIONS, type StyleOptions } from '../engine/rules';
import {
  INITIAL_ANSWERS,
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
  options: StyleOptions;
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

export function encodeUrl({ answers, stage, options }: Shared): string {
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
  p: z
    .string()
    .regex(/^[0-9a-f]{2}$/)
    .optional(),
  sh: z.enum(['c', 'e']).optional(),
  tm: z.literal('1').optional(),
});

const PART = /^(layer|top|bottom|footwear):([a-z-]+)\.([a-z-]+)(?:\.([0-9a-f]{6}))?$/;

interface ParsedPiece {
  ids: PieceIds;
  hex?: string;
}

/** `o` as pieces per slot, checked against the catalogue; null when anything is off. */
function parseOutfit(o: string): Partial<Record<PieceSlot, ParsedPiece | 'none'>> | null {
  const out: Partial<Record<PieceSlot, ParsedPiece | 'none'>> = {};
  for (const part of o.split('~')) {
    if (part === 'layer:none') {
      if (out.layer) return null;
      out.layer = 'none';
      continue;
    }
    const m = PART.exec(part);
    if (!m) return null;
    const [, slot, garmentId = '', colorName = '', hex] = m;
    const s = slot as PieceSlot;
    const garment = GARMENT_BY_ID.get(garmentId);
    const color = resolveColorName(colorName);
    if (out[s] || garment?.slot !== s || !color) return null;
    out[s] = { ids: [garmentId, color], ...(hex ? { hex } : {}) };
  }
  return out;
}

const FRESH: Shared = { answers: INITIAL_ANSWERS, stage: null, options: DEFAULT_STYLE_OPTIONS };
const fail: Decoded = { ok: false, shared: FRESH };

export function decodeUrl(search: string): Decoded {
  const raw = Object.fromEntries(new URLSearchParams(search));
  if (Object.keys(raw).length === 0) return { ok: true, shared: FRESH };
  const parsed = Params.safeParse(raw);
  if (!parsed.success) return fail;
  const { pa, ev, o, p, sh, tm } = parsed.data;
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
    return {
      ok: true,
      shared: { answers: { ...INITIAL_ANSWERS, step, path, event }, stage: null, options },
    };
  }

  if (!path || !event || p === undefined) return fail;
  const pieces = parseOutfit(o);
  if (!pieces) return fail;
  const top = pieces.top;
  const footwear = pieces.footwear;
  const layer = pieces.layer;
  const suit = !!layer && layer !== 'none' && isSuit(layer.ids[0]);
  const bottom = pieces.bottom;
  if (!layer || top === 'none' || !top || footwear === 'none' || !footwear) return fail;
  if (suit ? bottom : !bottom || bottom === 'none') return fail;

  const pins = parseInt(p, 16);
  const chosen: Answers['pieces'] = {};
  for (const [i, slot] of SLOTS.entries()) {
    const piece = pieces[slot];
    const g = (pins & garmentBit(i)) !== 0;
    const c = (pins & colourBit(i)) !== 0;
    const present = !!piece && piece !== 'none';
    if ((c && !g) || (g && !present)) return fail;
    if (present && piece.hex && !c) return fail;
    if (path === 'check' && present !== g) return fail;
    if (path === 'check' && present && !c) return fail;
    if (!g || !present) continue;
    const [garmentId, colorId] = piece.ids;
    const color: PieceChoice['color'] = !c
      ? null
      : piece.hex
        ? { kind: 'custom', oklch: oklchOf(piece.hex), pairedAs: colorId as ColorId }
        : { kind: 'library', id: colorId as ColorId };
    chosen[slot] = { garmentId, color };
  }
  const anyChosen = Object.keys(chosen).length > 0;
  if (path === 'find' ? !anyChosen : path === 'whole' ? anyChosen : false) return fail;

  const ids = (x: ParsedPiece | 'none' | undefined): PieceIds | null =>
    x && x !== 'none' ? x.ids : null;
  return {
    ok: true,
    shared: {
      answers: { step: 'results', path, event, pieces: chosen, jacket: !!chosen.layer },
      stage: { layer: ids(layer), top: top.ids, bottom: ids(bottom), footwear: footwear.ids },
      options,
    },
  };
}
