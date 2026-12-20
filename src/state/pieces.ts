/**
 * Complete my outfit's first step (canvas CP4, MC1): the pieces the visitor has, and what the app
 * says about them. Pure, so the words are tested without a browser.
 */
import type { Oklch } from '../color/convert';
import type { ColorId } from '../data/colors';
import { GARMENTS, coveredSlots, type GarmentDef } from '../data/garments';
import { conflicts } from '../engine/conflicts';
import type { EmptyReason } from '../engine/empty';
import type { RankRequest } from '../engine/enumerate';
import { resolve, type OutfitIds, type PieceIds, type ResolvedOutfit } from '../engine/resolve';
import { capital, pieceName, type SlotRead } from '../engine/rules';

/** One to three pieces, by slot. A suit sits in the layer and fills the bottom too. */
export type Mine = Partial<Record<SlotRead, PieceIds>>;

const OUTSIDE_IN: readonly SlotRead[] = ['layer', 'top', 'bottom', 'footwear'];
const GARMENT_BY_ID: ReadonlyMap<string, GarmentDef> = new Map(GARMENTS.map((g) => [g.id, g]));
const isSuit = (piece: PieceIds | undefined): boolean => {
  const garment = piece && GARMENT_BY_ID.get(piece[0]);
  return !!garment && garment.slot === 'layer' && coveredSlots(garment).includes('bottom');
};

/** One piece put in or, with null, taken out. A suit brings its own trousers, so it takes their place. */
export function withMine(mine: Mine, slot: SlotRead, piece: PieceIds | null): Mine {
  const next: Mine = {};
  for (const s of OUTSIDE_IN) {
    const now = s === slot ? piece : mine[s];
    if (now) next[s] = now;
  }
  if (isSuit(next.layer)) {
    // The newer of the two stays.
    if (slot === 'bottom' && piece) delete next.layer;
    else delete next.bottom;
  }
  return next;
}

const filled = (mine: Mine): number =>
  OUTSIDE_IN.filter((slot) => mine[slot]).length + (isSuit(mine.layer) ? 1 : 0);

/** Whether there is something to build around, and something left to pick. */
export const readiness = (mine: Mine): 'none' | 'ready' | 'whole' => {
  const n = filled(mine);
  return n === 0 ? 'none' : n < OUTSIDE_IN.length ? 'ready' : 'whole';
};

/** Enough on to check: a top, something below it and shoes. A jacket is optional. */
export const dressed = (mine: Mine): boolean =>
  !!mine.top && !!mine.footwear && (!!mine.bottom || isSuit(mine.layer));

/** The outfit the visitor has on, or null while a piece is missing. */
export function wornIds(mine: Mine): OutfitIds | null {
  const { layer = null, top, bottom = null, footwear } = mine;
  return top && footwear && dressed(mine) ? { layer, top, bottom, footwear } : null;
}

/** "Still to add: a top and shoes.", or nothing when the outfit can be checked. */
export function stillToAdd(mine: Mine): string {
  const missing = [
    ...(mine.top ? [] : ['a top']),
    ...(mine.bottom || isSuit(mine.layer) ? [] : ['a bottom']),
    ...(mine.footwear ? [] : ['shoes']),
  ];
  return missing.length > 0 ? `Still to add: ${listed(missing)}.` : '';
}

export const chosenOf = (mine: Mine): RankRequest['chosen'] =>
  Object.fromEntries(
    Object.entries(mine).map(([slot, [garmentId, colorId]]) => [
      slot,
      { garmentId, colorId: colorId as ColorId },
    ]),
  );

/** Stands in for a piece the app will pick: plain shapes in grey (canvas CP4). */
const STAND_IN = {
  layer: null,
  top: ['ocbd', 'light-grey'],
  bottom: ['chinos', 'light-grey'],
  footwear: ['derby', 'light-grey'],
} as const satisfies OutfitIds;

/** The figure in the visitor's pieces, the rest in grey. */
export const standIn = (mine: Mine): ResolvedOutfit =>
  resolve({ ...STAND_IN, ...mine, ...(isSuit(mine.layer) ? { bottom: null } : {}) });

export interface MineRow {
  slot: SlotRead;
  /** "Jacket", "Suit". */
  label: string;
  /** null: the app picks it. */
  piece: { name: string; color: Oklch; ids: PieceIds } | null;
}

const LABEL: Record<SlotRead, string> = {
  layer: 'Jacket',
  top: 'Top',
  bottom: 'Bottom',
  footwear: 'Shoes',
};

/** A row per slot, outside in; a suit is one row. */
export function mineRows(mine: Mine): MineRow[] {
  const o = standIn(mine);
  const suit = isSuit(mine.layer);
  return OUTSIDE_IN.flatMap((slot) => {
    if (slot === 'bottom' && suit) return [];
    const ids = mine[slot];
    const p = o[slot];
    return {
      slot,
      label: slot === 'layer' && suit ? 'Suit' : LABEL[slot],
      piece:
        ids && p
          ? {
              name: capital(pieceName(p, { plural: slot === 'footwear' })),
              color: p.color.oklch,
              ids,
            }
          : null,
    };
  });
}

const listed = (words: readonly string[]): string =>
  words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1) ?? ''}`;

/** The figure in words: "Your olive chinos. The grey pieces are ours to pick." */
export function mineLabel(mine: Mine, tool: 'complete' | 'check' = 'complete'): string {
  const o = standIn(mine);
  const names = OUTSIDE_IN.flatMap((slot) => {
    const p = mine[slot] ? o[slot] : null;
    return p ? [pieceName(p, { plural: slot === 'footwear' })] : [];
  });
  const check = tool === 'check';
  const grey = check ? 'The grey pieces aren’t added yet.' : 'The grey pieces are ours to pick.';
  if (names.length === 0) return grey;
  return `Your ${listed(names)}.${(check ? dressed(mine) : readiness(mine) === 'whole') ? '' : ` ${grey}`}`;
}

/** Whether a slot on the result still holds the visitor's own piece. */
export const isMine = (mine: Mine, slot: SlotRead, ids: OutfitIds): boolean => {
  const own = mine[slot];
  const on = ids[slot];
  return !!own && !!on && own[0] === on[0] && own[1] === on[1];
};

const RELEASE: Record<SlotRead, string> = {
  layer: 'jacket',
  top: 'top',
  bottom: 'bottom',
  footwear: 'shoes',
};

/** Why nothing goes with these pieces, in one sentence, until Nothing fits has its own screen. */
export function whyNothing(mine: Mine, event: string | null, empty: EmptyReason | null): string {
  const pieces = OUTSIDE_IN.flatMap((slot) => {
    const own = mine[slot];
    const garment = own && GARMENT_BY_ID.get(own[0]);
    return own && garment ? [{ slot, garment, colorId: own[1] }] : [];
  });
  const clash = conflicts(pieces, event)[0];
  if (clash) return clash.text;
  const release = empty?.release;
  if (!release) return 'Try a different piece, or a different event.';
  const what = RELEASE[release.slot];
  return release.what === 'colour'
    ? `Your ${what} would work in another colour.`
    : `Without your ${what}, the rest would work.`;
}
