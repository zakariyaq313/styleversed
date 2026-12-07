/**
 * Garment taxonomy & formality — v1 (Western menswear).
 *
 * Formality scale (product definition informed by sources, not an industry standard):
 *   1 Athleisure / lounge · 2 Casual · 3 Smart casual · 4 Business casual / tailored casual · 5 Business formal
 *
 * `colors` lists the library colours each garment realistically comes in. This is a PRODUCT
 * HEURISTIC (what you can actually buy), not a styling rule — Custom Mode ignores it.
 *
 * Slots are data, not a union baked into components, so womenswear / one-piece / non-Western
 * catalogues can add slots later (`covers` lets a one-piece garment fill several slots).
 */
import type { ColorId, ColorRole } from './colors';

export type SlotId = 'layer' | 'top' | 'bottom' | 'footwear' | (string & {});
export type Formality = 1 | 2 | 3 | 4 | 5;

export interface SlotDef {
  id: SlotId;
  label: string;
  required: boolean;
  /** visual weight used by theming and by "accent on the largest garment" checks */
  areaWeight: number;
  /** a one-piece garment covers several slots (stretch) */
  covers?: SlotId[];
}

export interface GarmentDef {
  id: string;
  name: string;
  slot: SlotId;
  formality: { min: Formality; max: Formality };
  tags: readonly string[];
  colors: readonly ColorId[];
  /** roles a colour must have to be used here (footwear: leather or a sneaker neutral) */
  allowedRoles?: readonly ColorRole[];
  catalog: 'menswear-western' | (string & {});
  /** v1 ships 8; the rest are added in Week 3 if on pace */
  tier: 'v1' | 'week3';
}

export const SLOTS: readonly SlotDef[] = [
  { id: 'layer', label: 'Layer', required: false, areaWeight: 0.3 },
  { id: 'top', label: 'Top', required: true, areaWeight: 0.25 },
  { id: 'bottom', label: 'Bottom', required: true, areaWeight: 0.35 },
  { id: 'footwear', label: 'Footwear', required: true, areaWeight: 0.1 },
];

const SHIRTING: ColorId[] = ['optic-white', 'ecru', 'oxford-blue', 'chambray', 'dusty-pink', 'sage', 'heather-grey', 'navy', 'charcoal', 'black', 'olive', 'burgundy', 'forest'];
const KNIT: ColorId[] = ['ecru', 'heather-grey', 'mid-grey', 'charcoal', 'navy', 'ink', 'black', 'stone', 'camel', 'tobacco', 'olive', 'burgundy', 'forest', 'rust', 'mustard', 'petrol'];

export const GARMENTS: readonly GarmentDef[] = [
  // ---------- Top ----------
  { id: 'crew-tee', name: 'Crew-neck tee', slot: 'top', formality: { min: 1, max: 2 }, tags: ['knit', 'casual'], tier: 'v1', catalog: 'menswear-western',
    colors: ['optic-white', 'ecru', 'heather-grey', 'mid-grey', 'charcoal', 'navy', 'black', 'stone', 'khaki', 'olive', 'sage', 'forest', 'rust', 'terracotta', 'mustard', 'burgundy', 'dusty-pink', 'petrol', 'slate'] },
  { id: 'ocbd', name: 'Oxford button-down', slot: 'top', formality: { min: 2, max: 4 }, tags: ['woven', 'bridge'], tier: 'v1', catalog: 'menswear-western', colors: SHIRTING },
  { id: 'crew-knit', name: 'Crewneck knit', slot: 'top', formality: { min: 2, max: 4 }, tags: ['knit'], tier: 'week3', catalog: 'menswear-western', colors: KNIT },

  // ---------- Bottom ----------
  { id: 'jeans', name: 'Five-pocket jeans', slot: 'bottom', formality: { min: 2, max: 3 }, tags: ['denim'], tier: 'v1', catalog: 'menswear-western',
    colors: ['light-wash', 'mid-wash', 'indigo-rinse', 'washed-black', 'black', 'optic-white', 'ecru'] },
  { id: 'chinos', name: 'Chinos', slot: 'bottom', formality: { min: 2, max: 4 }, tags: ['woven', 'cotton'], tier: 'v1', catalog: 'menswear-western',
    colors: ['stone', 'khaki', 'ecru', 'taupe', 'camel', 'olive', 'navy', 'charcoal', 'mid-grey', 'tobacco', 'espresso', 'black', 'rust', 'forest', 'burgundy'] },
  { id: 'wool-trousers', name: 'Wool trousers', slot: 'bottom', formality: { min: 3, max: 5 }, tags: ['tailored', 'wool'], tier: 'week3', catalog: 'menswear-western',
    colors: ['charcoal', 'mid-grey', 'heather-grey', 'navy', 'ink', 'black', 'taupe', 'stone', 'espresso', 'olive'] },

  // ---------- Layer (optional slot: "none" is valid) ----------
  { id: 'chore-jacket', name: 'Chore jacket', slot: 'layer', formality: { min: 2, max: 3 }, tags: ['workwear', 'casual'], tier: 'v1', catalog: 'menswear-western',
    colors: ['navy', 'indigo-rinse', 'ecru', 'stone', 'khaki', 'olive', 'tobacco', 'rust', 'black', 'forest', 'slate'] },
  { id: 'unstructured-blazer', name: 'Unstructured blazer', slot: 'layer', formality: { min: 3, max: 4 }, tags: ['tailored'], tier: 'v1', catalog: 'menswear-western',
    colors: ['navy', 'ink', 'charcoal', 'mid-grey', 'camel', 'olive', 'tobacco', 'stone', 'slate', 'forest', 'burgundy', 'black'] },

  // ---------- Footwear ----------
  { id: 'leather-sneaker', name: 'Leather sneaker', slot: 'footwear', formality: { min: 1, max: 3 }, tags: ['sneaker'], tier: 'v1', catalog: 'menswear-western',
    colors: ['optic-white', 'ecru', 'black', 'navy', 'heather-grey', 'tobacco'] },
  { id: 'penny-loafer', name: 'Penny loafer', slot: 'footwear', formality: { min: 3, max: 4 }, tags: ['leather', 'slip-on'], tier: 'v1', catalog: 'menswear-western',
    allowedRoles: ['leather'], colors: ['cognac', 'tobacco', 'espresso', 'oxblood', 'black'] },
  { id: 'derby', name: 'Derby', slot: 'footwear', formality: { min: 3, max: 5 }, tags: ['leather', 'laced'], tier: 'week3', catalog: 'menswear-western',
    allowedRoles: ['leather'], colors: ['cognac', 'tobacco', 'espresso', 'oxblood', 'black'] },
];

/**
 * Hard vetoes (product heuristics; see docs/styling-rules.md R12–R14). Guided Mode never
 * produces these; Custom Mode allows them but shows an informational note.
 */
export interface Veto {
  id: string;
  /** every listed garment id (or tag prefixed with '#') must be present for the veto to fire */
  all: readonly string[];
  note: string;
}

export const VETOES: readonly Veto[] = [
  { id: 'blazer-with-lounge', all: ['unstructured-blazer', '#athletic'], note: 'A blazer over athletic or lounge bottoms clashes in formality.' },
  { id: 'leather-shoe-with-f1', all: ['#leather', '#formality-1'], note: 'Loafers and derbies are too formal for athleisure pieces.' },
  { id: 'three-way-spread', all: ['wool-trousers', 'chore-jacket', 'leather-sneaker'], note: 'Wool trousers, a chore jacket and sneakers pull three ways at once.' },
];

/** Explicit whitelist (one school of thought): the classic smart-casual high-low. */
export const WHITELIST: readonly { id: string; all: readonly string[]; note: string }[] = [
  { id: 'high-low', all: ['unstructured-blazer', 'jeans', 'leather-sneaker'], note: 'One tailored piece lifts a casual base.' },
];
