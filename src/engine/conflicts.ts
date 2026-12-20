/**
 * Step 3's conflicts (CLAUDE.md §7.9): the chosen pieces that can't make any outfit, caught before
 * a results page. Uses the engine's own formality gates (R7), so step 3 and ranking never disagree:
 * two pieces more than FORMALITY_GAP_MAX levels apart, or a piece whose range misses the event's
 * window. One sentence per conflict, in the design's wording.
 */
import { COLOR_BY_ID, type ColorId } from '../data/colors';
import type { GarmentDef, SlotId } from '../data/garments';
import { EVENT_BY_ID, OCCASIONS, windowAt } from '../data/occasions';
import { garmentPhrase, isPluralName, rangeText } from '../data/wording';
import { FORMALITY_GAP_MAX } from './gates';
import { pieceRange, rangeGap, type Range } from './metrics';
import { capital } from './rules';

export interface ChosenPiece {
  slot: SlotId;
  garment: GarmentDef;
  /** The library colour id the rules judge (a custom colour's `pairedAs`); null when left to the app. */
  colorId: string | null;
}

export interface Conflict {
  kind: 'apart' | 'event';
  /** The rows to flag, in the order the sentence names them. */
  slots: readonly SlotId[];
  text: string;
}

/** The levels a piece can reach: with no colour yet, the garment's full range. */
function rangeOf({ slot, garment, colorId }: ChosenPiece): Range {
  const color = colorId ? COLOR_BY_ID.get(colorId as ColorId) : undefined;
  return color ? pieceRange({ slot, garment, color }) : garment.formality;
}

export function conflicts(pieces: readonly ChosenPiece[], eventId: string | null): Conflict[] {
  const ranged = pieces.map((p) => ({ ...p, range: rangeOf(p) }));
  const found: Conflict[] = [];

  for (const [i, a] of ranged.entries()) {
    for (const b of ranged.slice(i + 1)) {
      if (rangeGap(a.range, b.range) <= FORMALITY_GAP_MAX) continue;
      const [casual, dressy] = a.range.max <= b.range.max ? [a, b] : [b, a];
      found.push({
        kind: 'apart',
        slots: [casual.slot, dressy.slot],
        text: `${capital(garmentPhrase(casual.garment))} (${rangeText(casual.range)}) and ${garmentPhrase(dressy.garment)} (${rangeText(dressy.range)}) can’t be in the same outfit.`,
      });
    }
  }

  const event = eventId ? EVENT_BY_ID.get(eventId) : undefined;
  if (event) {
    const occasion = OCCASIONS[event.occasion];
    const [min, max] = windowAt(event.occasion, event.id);
    const window = { min, max };
    for (const p of ranged) {
      if (rangeGap(p.range, window) === 0) continue;
      const verb = isPluralName(p.garment) ? 'are' : 'is';
      found.push({
        kind: 'event',
        slots: [p.slot],
        text: `${capital(garmentPhrase(p.garment))} ${verb} ${rangeText(p.range)}; ${event.name} is ${occasion.name}.`,
      });
    }
  }
  return found;
}
