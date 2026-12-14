/**
 * The guided start's answers (CLAUDE.md §2.1, §8.4): which path, which event, which pieces. A pure
 * reducer plus `stepView`, which derives everything the step screens show (progress, Continue,
 * the note beside it, step-3 conflicts), so the rules for moving on are tested without a browser.
 */
import type { Oklch } from '../color/convert';
import type { ColorId } from '../data/colors';
import { GARMENTS, coveredSlots, pickerColors, type GarmentDef } from '../data/garments';
import { EVENT_BY_ID, OCCASIONS } from '../data/occasions';
import { conflicts, type Conflict } from '../engine/conflicts';
import { DEFAULT_STYLE_OPTIONS, type StyleOptions } from '../engine/rules';

export type Path = 'find' | 'check' | 'whole';
export type StepId = 'path' | 'event' | 'pieces';
export type PieceSlot = 'layer' | 'top' | 'bottom' | 'footwear';

/** A colour the user chose: a library colour, or their own, judged as the nearest one (D32). */
export type ColorRef =
  { kind: 'library'; id: ColorId } | { kind: 'custom'; oklch: Oklch; pairedAs: ColorId };

export interface PieceChoice {
  garmentId: string;
  /** null: "Any colour", left to the app (find path only). */
  color: ColorRef | null;
}

export interface Answers {
  step: StepId | 'results';
  path: Path | null;
  event: string | null;
  pieces: Partial<Record<PieceSlot, PieceChoice>>;
  /** The optional jacket row is showing. */
  jacket: boolean;
  /** Shoe school and temperature matching (CLAUDE.md §2.5): preferences, kept on Start over. */
  style: StyleOptions;
}

export const INITIAL_ANSWERS: Answers = {
  step: 'path',
  path: null,
  event: null,
  pieces: {},
  jacket: false,
  style: DEFAULT_STYLE_OPTIONS,
};

export type AnswersAction =
  | { type: 'path'; path: Path }
  | { type: 'event'; event: string }
  | { type: 'garment'; slot: PieceSlot; garmentId: string | null }
  | { type: 'color'; slot: PieceSlot; color: ColorRef | null }
  | { type: 'jacket/add' }
  | { type: 'jacket/remove' }
  /** "Wear separate trousers": the suit goes, the jacket row stays empty. */
  | { type: 'suit/split' }
  /** Undo: put back answers saved before a change. */
  | { type: 'restore'; answers: Answers }
  | { type: 'style'; style: StyleOptions }
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'start-over' };

const GARMENT_BY_ID: ReadonlyMap<string, GarmentDef> = new Map(GARMENTS.map((g) => [g.id, g]));

export function garmentOf(choice: PieceChoice | undefined): GarmentDef | undefined {
  return choice ? GARMENT_BY_ID.get(choice.garmentId) : undefined;
}

export const stepsFor = (path: Path | null): readonly StepId[] =>
  path === 'whole' ? ['path', 'event'] : ['path', 'event', 'pieces'];

/** The suit covers the bottom: that row is locked to its trousers. */
export const suitOn = (a: Answers): boolean => {
  const layer = garmentOf(a.pieces.layer);
  return !!layer && coveredSlots(layer).includes('bottom');
};

/** The colour id the rules judge: a library colour, or a custom colour's pairedAs. */
export const judgedColor = (ref: ColorRef | null): ColorId | null =>
  !ref ? null : ref.kind === 'library' ? ref.id : ref.pairedAs;

/**
 * The colour a row keeps when its garment changes. A library colour carries over only if the new
 * garment is sold in it (the design's rule); your own colour always does, since it is the colour
 * of the thing you own.
 */
export function carriedColor(color: ColorRef | null, garment: GarmentDef): ColorRef | null {
  if (!color) return null;
  return color.kind === 'custom' || pickerColors(garment).includes(color.id) ? color : null;
}

type Pieces = Answers['pieces'];
const PIECE_SLOTS: readonly PieceSlot[] = ['layer', 'top', 'bottom', 'footwear'];

/** The pieces without one slot's choice. */
function without(pieces: Pieces, slot: PieceSlot): Pieces {
  const out: Pieces = {};
  for (const s of PIECE_SLOTS) {
    const choice = pieces[s];
    if (s !== slot && choice) out[s] = choice;
  }
  return out;
}

function withGarment(a: Answers, slot: PieceSlot, garmentId: string | null): Answers {
  const garment = garmentId ? GARMENT_BY_ID.get(garmentId) : undefined;
  if (!garment) return { ...a, pieces: without(a.pieces, slot) };
  const pieces = { ...a.pieces };
  pieces[slot] = {
    garmentId: garment.id,
    color: carriedColor(a.pieces[slot]?.color ?? null, garment),
  };
  if (coveredSlots(garment).includes('bottom') && slot !== 'bottom') delete pieces.bottom;
  return { ...a, pieces };
}

export function answersReducer(a: Answers, action: AnswersAction): Answers {
  switch (action.type) {
    case 'path':
      return { ...a, path: action.path };
    case 'event':
      return { ...a, event: action.event };
    case 'garment':
      return withGarment(a, action.slot, action.garmentId);
    case 'color': {
      const current = a.pieces[action.slot];
      if (!current) return a;
      return { ...a, pieces: { ...a.pieces, [action.slot]: { ...current, color: action.color } } };
    }
    case 'jacket/add':
      return { ...a, jacket: true };
    case 'jacket/remove': {
      const pieces = { ...a.pieces };
      delete pieces.layer;
      return { ...a, pieces, jacket: false };
    }
    case 'suit/split': {
      const pieces = { ...a.pieces };
      delete pieces.layer;
      return { ...a, pieces, jacket: true };
    }
    case 'restore':
      return action.answers;
    case 'next': {
      if (a.step === 'results' || !stepView(a).canContinue) return a;
      const steps = stepsFor(a.path);
      const next = steps[steps.indexOf(a.step) + 1];
      return { ...a, step: next ?? 'results' };
    }
    case 'back': {
      const steps = stepsFor(a.path);
      if (a.step === 'results') return { ...a, step: steps.at(-1) ?? 'path' };
      const i = steps.indexOf(a.step);
      return i > 0 ? { ...a, step: steps[i - 1] ?? 'path' } : a;
    }
    case 'style':
      return { ...a, style: action.style };
    case 'start-over':
      return { ...INITIAL_ANSWERS, style: a.style };
  }
}

export interface StepView {
  step: StepId;
  /** 1-based position and the number of steps on this path. */
  index: number;
  count: number;
  canContinue: boolean;
  nextLabel: string;
  nextNote: string;
  /** Step 3 on the find path only; the check path reports problems in its verdict. */
  conflicts: readonly Conflict[];
  flagged: ReadonlySet<PieceSlot>;
  suit: boolean;
}

const REQUIRED: readonly PieceSlot[] = ['top', 'bottom', 'footwear'];
const SLOT_WORD: Record<PieceSlot, string> = {
  layer: 'jacket',
  top: 'top',
  bottom: 'bottom',
  footwear: 'shoes',
};

export function stepView(a: Answers): StepView {
  const step: StepId = a.step === 'results' ? (stepsFor(a.path).at(-1) ?? 'pieces') : a.step;
  const steps = stepsFor(a.path);
  const check = a.path === 'check';
  const suit = suitOn(a);
  const last = step === steps.at(-1) && step !== 'path';

  const chosen = (Object.entries(a.pieces) as [PieceSlot, PieceChoice][]).flatMap(
    ([slot, choice]) => {
      const garment = garmentOf(choice);
      return garment ? [{ slot, garment, colorId: judgedColor(choice.color) }] : [];
    },
  );
  const found = step === 'pieces' && !check ? conflicts(chosen, a.event) : [];
  const flagged = new Set(found.flatMap((c) => c.slots as PieceSlot[]));

  const covered = (slot: PieceSlot) => slot === 'bottom' && suit;
  const filled = REQUIRED.filter((slot) => {
    if (covered(slot)) return !check || !!a.pieces.layer?.color;
    const choice = a.pieces[slot];
    return !!choice && (!check || !!choice.color);
  }).length;
  const missing = REQUIRED.filter((slot) => !a.pieces[slot] && !covered(slot)).map(
    (slot) => SLOT_WORD[slot],
  );

  let canContinue = false;
  let nextNote = '';
  if (step === 'path') canContinue = !!a.path;
  if (step === 'event') {
    canContinue = !!a.event;
    const event = a.event ? EVENT_BY_ID.get(a.event) : undefined;
    if (event) nextNote = `${event.name} · ${OCCASIONS[event.occasion].name}`;
  }
  if (step === 'pieces') {
    if (check) {
      // The jacket is optional, but a chosen one needs its colour too (a suit's is counted above).
      const layer = a.pieces.layer;
      const jacketUncoloured = !suit && !!layer?.garmentId && !layer.color;
      canContinue = filled === REQUIRED.length && !jacketUncoloured;
      nextNote =
        filled === REQUIRED.length && jacketUncoloured
          ? 'Choose a colour for the jacket'
          : `${String(filled)} of 3 pieces chosen`;
    } else {
      canContinue = chosen.length > 0 && found.length === 0;
      nextNote =
        found.length > 0
          ? 'Nothing fits yet'
          : chosen.length === 0
            ? 'Choose at least one piece'
            : missing.length > 0
              ? `We’ll suggest ${missing.join(' and ')}`
              : 'We’ll suggest any colours left open';
    }
  }

  return {
    step,
    index: steps.indexOf(step) + 1,
    count: steps.length,
    canContinue,
    nextLabel: last ? (check ? 'Check my outfit' : 'Show outfits') : 'Continue',
    nextNote,
    conflicts: found,
    flagged,
    suit,
  };
}
