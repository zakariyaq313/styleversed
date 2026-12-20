/**
 * The picker for a piece the visitor owns (canvas MC1, D53): every colour in one list, and what a
 * search says. The groups and the search rules are the first app's (pickerModel), which the cutover
 * moves here.
 */
import type { ColorId } from '../../data/colors';
import type { GarmentDef } from '../../data/garments';
import type { SlotRead } from '../../engine/rules';
import { pickerModel } from '../ColorPicker/pickerModel';
import { garmentsFor } from '../../state/suggestion';

export const GARMENT_PICKER: Record<SlotRead, readonly GarmentDef[]> = {
  layer: garmentsFor('layer'),
  top: garmentsFor('top'),
  bottom: garmentsFor('bottom'),
  footwear: garmentsFor('footwear'),
};

export interface PickColours {
  groups: { name: string; aside?: string; ids: readonly ColorId[] }[];
  /** What the search found, in a sentence. */
  note: string;
  /** The one colour the search names, which is then chosen. */
  named: ColorId | null;
}

export function pickColours(garment: GarmentDef, query: string): PickColours {
  const { groups, note, searchPick } = pickerModel(garment, query, null, true);
  const missing = note.startsWith('No colour called');
  return {
    groups: groups.map((group) =>
      group.name.startsWith('Not usual') ? { ...group, aside: 'yours might be' } : group,
    ),
    // The first app's sentence goes on to offer its own-colour chooser, which is gone (D52).
    note: missing ? `No colour called “${query.trim()}”. Try a family, like green or brown.` : note,
    named: searchPick,
  };
}
