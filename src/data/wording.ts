/**
 * How garments and formality ranges read in sentences ("Joggers (Lounge only) and a closed formal
 * lace-up …"). Pure; the UI and the engine's step-3 conflicts share it.
 */
import type { GarmentDef } from './garments';

const LEVEL_NAMES = ['', 'Lounge', 'Casual', 'Smart casual', 'Business casual', 'Business formal'];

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

/** A formality range in words: "Lounge only", "Business casual and up", "up to Casual". */
export function rangeText({ min, max }: { min: number; max: number }): string {
  const lo = LEVEL_NAMES[min] ?? '';
  const hi = LEVEL_NAMES[max] ?? '';
  if (min === max) return `${lo} only`;
  if (max === 5) return `${lo} and up`;
  if (min === 1) return `up to ${hi}`;
  return `${lo} to ${hi}`;
}
