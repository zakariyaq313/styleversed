/**
 * How a garment reads in the middle of a sentence ("a closed formal lace-up", "joggers"). Pure; the
 * UI and the engine's notes share it.
 */
import type { GarmentDef } from './garments';

/** The plain name in the middle of a sentence: "casual shirt", but "T-shirt" keeps its capital. */
export function lowerName(garment: GarmentDef): string {
  const { name } = garment;
  return name[1] === '-' ? name : name.charAt(0).toLowerCase() + name.slice(1);
}

/** Names such as Joggers, Chinos and Formal trousers are already plural. */
export const isPluralName = (garment: GarmentDef): boolean =>
  garment.plural.toLowerCase() === garment.name.toLowerCase();

/** "a casual shirt", "an overcoat", "joggers". */
export function garmentPhrase(garment: GarmentDef): string {
  const name = lowerName(garment);
  if (isPluralName(garment)) return name;
  return `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name}`;
}

/**
 * The stamp by the figure's shoulder (D85): `classic` for suits, separates and shirts, `effortless`
 * for the casual classics. Which outfits earn one is engine/stamp.ts.
 */
export type StampId = 'classic' | 'effortless';

export const STAMP_WORDS: Readonly<Record<StampId, string>> = {
  classic: 'Classic.',
  effortless: 'Effortless.',
};
