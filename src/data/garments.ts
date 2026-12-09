/**
 * Garment taxonomy and formality: v1 (Western menswear). 29 garments.
 *
 * Source: docs/reports/Menswear catalogue and pairing rules.md (decisions D3, D5, D6, D10, D11
 * in docs/decisions.md, 2026-12-08).
 *
 * Formality scale (a product definition informed by sources, not an industry standard):
 *   1 Lounge / athleisure · 2 Casual · 3 Smart casual · 4 Business casual · 5 Business formal
 * Levels 3 and 4 overlap in real life; each occasion accepts a window (styling-rules.md, Occasion).
 *
 * Colour lists are a PRODUCT HEURISTIC about what is commonly sold, not a styling rule:
 *  - colors:           the common palette ("Usual for a …" in the picker); suggested first
 *  - rareColors:       real but less common ("Less common" in the picker); suggested, ranked lower
 *  - customOnlyColors: sold, but never suggested and not offered in the v1 picker (e.g. a black suit)
 *  - peakColors:       only these reach `formality.max`; every other colour tops out one step
 *                      lower (e.g. a dress shirt reaches 5 only in white, light blue, pale pink
 *                      or cream). Omitted means every colour reaches the max.
 * The picker offers `colors` and `rareColors` on every path.
 *
 * Slots are data, so later catalogues can add slots. A garment can fill several slots through
 * `covers`: the suit is one garment covering Layer and Bottom, so a mismatched suit can't exist.
 */
import type { ColorId, ColorRole } from './colors';

export type SlotId = 'layer' | 'top' | 'bottom' | 'footwear' | (string & {});
export type Formality = 1 | 2 | 3 | 4 | 5;

export interface SlotDef {
  id: SlotId;
  label: string;
  required: boolean;
  /** Visual weight, used by theming and by "accent on the largest garment" checks. */
  areaWeight: number;
}

export interface GarmentDef {
  id: string;
  name: string;
  /** The slot the garment is picked from. */
  slot: SlotId;
  /** Every slot the garment fills, including `slot`. Omitted means just `slot`. */
  covers?: readonly SlotId[];
  formality: { min: Formality; max: Formality };
  tags: readonly string[];
  colors: readonly ColorId[];
  rareColors?: readonly ColorId[];
  customOnlyColors?: readonly ColorId[];
  peakColors?: readonly ColorId[];
  /** Roles a colour must have to be used here (smooth shoes: leather; suede shoes: suede). */
  allowedRoles?: readonly ColorRole[];
  catalog: 'menswear-western' | (string & {});
}

export const SLOTS: readonly SlotDef[] = [
  { id: 'layer', label: 'Layer', required: false, areaWeight: 0.3 },
  { id: 'top', label: 'Top', required: true, areaWeight: 0.25 },
  { id: 'bottom', label: 'Bottom', required: true, areaWeight: 0.35 },
  { id: 'footwear', label: 'Footwear', required: true, areaWeight: 0.1 },
];

const M = 'menswear-western';

/**
 * Tags the rules rely on:
 *  #tailored-jacket  suit, sport coat, unstructured blazer
 *  #athletic         lounge or sports pieces (sweatpants, running sneakers)
 *  #dress-shoe       every leather or suede shoe that isn't a sneaker
 *  #smooth-leather / #suede / #sneaker   footwear material (N8)
 *  #denim            denim garments (R5)
 *  #formal-shirt     the dress shirt (N1, N2)
 */
export const GARMENTS: readonly GarmentDef[] = [
  // ---------- Top ----------
  { id: 'crew-tee', name: 'Crew-neck tee', slot: 'top', formality: { min: 1, max: 2 }, tags: ['knit', 'casual'], catalog: M,
    colors: ['optic-white', 'black', 'navy', 'light-grey', 'ecru', 'charcoal'],
    rareColors: ['cream', 'mid-grey', 'stone', 'khaki', 'olive', 'moss', 'slate', 'sky-blue', 'sage', 'forest', 'teal', 'petrol', 'rust', 'terracotta', 'brick', 'coral', 'salmon', 'mustard', 'ochre', 'burgundy', 'dusty-pink'] },
  { id: 'sweatshirt', name: 'Sweatshirt', slot: 'top', formality: { min: 1, max: 2 }, tags: ['knit', 'casual'], catalog: M,
    colors: ['light-grey', 'navy', 'black', 'ecru', 'charcoal'],
    rareColors: ['mid-grey', 'olive', 'forest', 'sage', 'burgundy', 'rust'] },
  { id: 'polo', name: 'Pique polo', slot: 'top', formality: { min: 2, max: 3 }, tags: ['knit', 'collared'], catalog: M,
    colors: ['optic-white', 'navy', 'light-grey', 'light-blue', 'forest', 'black'],
    rareColors: ['sky-blue', 'cornflower', 'sage', 'teal', 'dusty-pink', 'lavender', 'salmon', 'coral', 'terracotta', 'burgundy'] },
  { id: 'ocbd', name: 'Oxford button-down', slot: 'top', formality: { min: 2, max: 4 }, tags: ['woven', 'collared'], catalog: M,
    colors: ['optic-white', 'light-blue', 'pale-pink', 'ecru'],
    rareColors: ['sky-blue', 'cornflower', 'dusty-pink', 'sage', 'coral', 'navy', 'olive', 'forest', 'burgundy'],
    customOnlyColors: ['black'] },
  { id: 'dress-shirt', name: 'Dress shirt', slot: 'top', formality: { min: 3, max: 5 }, tags: ['woven', 'collared', 'formal-shirt'], catalog: M,
    colors: ['optic-white', 'light-blue', 'pale-pink'],
    rareColors: ['cream', 'sky-blue', 'cornflower', 'lavender', 'chambray', 'coral'],
    customOnlyColors: ['navy', 'black'],
    peakColors: ['optic-white', 'light-blue', 'pale-pink', 'cream'] },
  { id: 'crew-knit', name: 'Crewneck sweater', slot: 'top', formality: { min: 2, max: 4 }, tags: ['knit'], catalog: M,
    colors: ['navy', 'light-grey', 'mid-grey', 'charcoal', 'ecru', 'camel'],
    rareColors: ['cream', 'black', 'stone', 'sand', 'tobacco', 'chocolate', 'olive', 'moss', 'slate', 'sky-blue', 'sage', 'forest', 'teal', 'petrol', 'rust', 'brick', 'terracotta', 'mustard', 'ochre', 'burgundy', 'aubergine', 'dusty-pink', 'lavender'] },

  // ---------- Bottom ----------
  { id: 'sweatpants', name: 'Sweatpants', slot: 'bottom', formality: { min: 1, max: 1 }, tags: ['knit', 'athletic'], catalog: M,
    colors: ['light-grey', 'charcoal', 'black', 'navy'],
    rareColors: ['olive', 'ecru'] },
  { id: 'shorts', name: 'Chino shorts', slot: 'bottom', formality: { min: 1, max: 2 }, tags: ['woven', 'cotton', 'casual'], catalog: M,
    colors: ['stone', 'khaki', 'navy', 'olive', 'ecru'],
    rareColors: ['optic-white', 'sand', 'mid-grey', 'sage', 'dusty-pink', 'salmon', 'coral'] },
  { id: 'jeans', name: 'Five-pocket jeans', slot: 'bottom', formality: { min: 2, max: 3 }, tags: ['denim'], catalog: M,
    colors: ['indigo-rinse', 'dark-wash', 'mid-wash', 'light-wash', 'washed-black'],
    rareColors: ['black', 'optic-white', 'ecru'] },
  { id: 'chinos', name: 'Chinos', slot: 'bottom', formality: { min: 2, max: 4 }, tags: ['woven', 'cotton'], catalog: M,
    colors: ['stone', 'sand', 'khaki', 'navy', 'olive', 'ecru'],
    rareColors: ['taupe', 'camel', 'light-grey', 'mid-grey', 'charcoal', 'slate', 'moss', 'tobacco', 'chocolate', 'espresso', 'black', 'forest', 'petrol', 'rust', 'brick', 'salmon', 'coral', 'burgundy'] },
  { id: 'linen-trousers', name: 'Linen trousers', slot: 'bottom', formality: { min: 2, max: 3 }, tags: ['woven', 'linen'], catalog: M,
    colors: ['stone', 'sand', 'ecru', 'optic-white', 'navy', 'olive', 'khaki'],
    rareColors: ['cream', 'taupe', 'sage', 'black'] },
  { id: 'wool-trousers', name: 'Wool trousers', slot: 'bottom', formality: { min: 3, max: 5 }, tags: ['tailored', 'wool'], catalog: M,
    colors: ['mid-grey', 'charcoal', 'light-grey', 'navy', 'taupe', 'sand', 'stone', 'cream', 'khaki'],
    rareColors: ['olive', 'chocolate', 'espresso', 'black'],
    peakColors: ['charcoal', 'navy', 'mid-grey'] },

  // ---------- Layer (optional slot: "none" is valid) ----------
  { id: 'suit', name: 'Suit', slot: 'layer', covers: ['layer', 'bottom'], formality: { min: 4, max: 5 }, tags: ['tailored', 'tailored-jacket', 'wool'], catalog: M,
    colors: ['navy', 'charcoal', 'mid-grey'],
    rareColors: ['light-grey', 'taupe', 'stone', 'espresso', 'olive'],
    customOnlyColors: ['black'],
    peakColors: ['navy', 'charcoal', 'mid-grey'] },
  { id: 'sport-coat', name: 'Sport coat', slot: 'layer', formality: { min: 3, max: 4 }, tags: ['tailored', 'tailored-jacket', 'structured'], catalog: M,
    colors: ['navy', 'charcoal', 'mid-grey', 'camel'],
    rareColors: ['stone', 'olive', 'tobacco', 'chocolate', 'forest', 'burgundy'] },
  { id: 'unstructured-blazer', name: 'Unstructured blazer', slot: 'layer', formality: { min: 3, max: 4 }, tags: ['tailored', 'tailored-jacket'], catalog: M,
    colors: ['navy', 'charcoal', 'mid-grey', 'camel', 'stone', 'olive'],
    rareColors: ['sand', 'slate', 'tobacco', 'forest', 'burgundy', 'black'] },
  { id: 'chore-jacket', name: 'Chore jacket', slot: 'layer', formality: { min: 2, max: 3 }, tags: ['workwear', 'casual'], catalog: M,
    colors: ['navy', 'indigo-rinse', 'ecru', 'olive', 'stone'],
    rareColors: ['khaki', 'moss', 'slate', 'tobacco', 'forest', 'rust', 'black'] },
  { id: 'denim-jacket', name: 'Denim jacket', slot: 'layer', formality: { min: 2, max: 2 }, tags: ['denim', 'casual'], catalog: M,
    colors: ['light-wash', 'mid-wash', 'dark-wash', 'indigo-rinse'],
    rareColors: ['washed-black', 'black', 'ecru'] },
  { id: 'bomber', name: 'Bomber jacket', slot: 'layer', formality: { min: 1, max: 2 }, tags: ['casual'], catalog: M,
    colors: ['black', 'navy', 'olive'],
    rareColors: ['charcoal', 'khaki', 'stone', 'burgundy'] },
  { id: 'overcoat', name: 'Overcoat', slot: 'layer', formality: { min: 3, max: 4 }, tags: ['coat', 'wool'], catalog: M,
    colors: ['camel', 'navy', 'charcoal', 'mid-grey'],
    rareColors: ['black', 'olive', 'chocolate', 'espresso', 'forest'] },

  // ---------- Footwear ----------
  { id: 'oxford', name: 'Cap-toe Oxford', slot: 'footwear', formality: { min: 4, max: 5 }, tags: ['dress-shoe', 'smooth-leather', 'laced'], catalog: M,
    allowedRoles: ['leather'],
    colors: ['black', 'espresso', 'chocolate'],
    rareColors: ['oxblood', 'tobacco', 'cognac'],
    peakColors: ['black', 'espresso', 'chocolate'] },
  { id: 'derby', name: 'Derby', slot: 'footwear', formality: { min: 3, max: 5 }, tags: ['dress-shoe', 'smooth-leather', 'laced'], catalog: M,
    allowedRoles: ['leather'],
    colors: ['black', 'espresso', 'chocolate', 'tobacco'],
    rareColors: ['oxblood', 'cognac', 'tan'],
    peakColors: ['black', 'espresso', 'chocolate'] },
  { id: 'penny-loafer', name: 'Penny loafer', slot: 'footwear', formality: { min: 3, max: 4 }, tags: ['dress-shoe', 'smooth-leather', 'slip-on'], catalog: M,
    allowedRoles: ['leather'],
    colors: ['espresso', 'chocolate', 'tobacco', 'oxblood', 'cognac'],
    rareColors: ['black', 'tan'] },
  { id: 'chelsea-boot', name: 'Chelsea boot', slot: 'footwear', formality: { min: 3, max: 5 }, tags: ['dress-shoe', 'smooth-leather', 'boot'], catalog: M,
    allowedRoles: ['leather'],
    colors: ['black', 'espresso', 'chocolate'],
    rareColors: ['tobacco', 'cognac'],
    peakColors: ['black', 'espresso', 'chocolate'] },
  { id: 'suede-loafer', name: 'Suede loafer', slot: 'footwear', formality: { min: 2, max: 4 }, tags: ['dress-shoe', 'suede', 'slip-on'], catalog: M,
    allowedRoles: ['suede'],
    colors: ['chocolate', 'snuff', 'tobacco', 'navy', 'taupe'],
    rareColors: ['espresso', 'sand', 'mid-grey', 'tan', 'black'],
    peakColors: ['chocolate', 'tobacco', 'navy', 'espresso', 'black'] },
  { id: 'suede-chelsea', name: 'Suede Chelsea boot', slot: 'footwear', formality: { min: 2, max: 4 }, tags: ['dress-shoe', 'suede', 'boot'], catalog: M,
    allowedRoles: ['suede'],
    colors: ['chocolate', 'snuff', 'tobacco', 'taupe'],
    rareColors: ['espresso', 'navy', 'sand', 'mid-grey', 'tan', 'black'],
    peakColors: ['chocolate', 'tobacco', 'navy', 'espresso', 'black'] },
  { id: 'chukka', name: 'Suede chukka', slot: 'footwear', formality: { min: 2, max: 4 }, tags: ['dress-shoe', 'suede', 'boot'], catalog: M,
    allowedRoles: ['suede'],
    colors: ['snuff', 'sand', 'chocolate', 'tobacco'],
    rareColors: ['stone', 'taupe', 'tan', 'espresso', 'navy', 'mid-grey'],
    peakColors: ['chocolate', 'tobacco', 'espresso', 'navy'] },
  { id: 'leather-sneaker', name: 'Leather sneaker', slot: 'footwear', formality: { min: 1, max: 3 }, tags: ['sneaker'], catalog: M,
    colors: ['optic-white', 'ecru', 'black'],
    rareColors: ['navy', 'light-grey', 'tobacco'] },
  { id: 'canvas-sneaker', name: 'Canvas sneaker', slot: 'footwear', formality: { min: 1, max: 2 }, tags: ['sneaker', 'canvas'], catalog: M,
    colors: ['optic-white', 'ecru', 'black', 'navy'],
    rareColors: ['mid-grey', 'olive', 'forest', 'burgundy'] },
  { id: 'running-sneaker', name: 'Running sneaker', slot: 'footwear', formality: { min: 1, max: 2 }, tags: ['sneaker', 'athletic'], catalog: M,
    colors: ['optic-white', 'black', 'light-grey', 'navy'],
    rareColors: ['mid-grey', 'charcoal', 'cornflower', 'forest', 'burgundy', 'coral'] },
];

/** Every slot a garment fills. */
export function coveredSlots(garment: GarmentDef): readonly SlotId[] {
  return garment.covers ?? [garment.slot];
}

/** Colours the picker offers and the engine may suggest for a garment: common first, then rare. */
export function pickerColors(garment: GarmentDef): readonly ColorId[] {
  return [...garment.colors, ...(garment.rareColors ?? [])];
}

/**
 * Garment-combination vetoes (styling-rules.md R14). The find and whole-outfit paths never
 * suggest these; the check path reports them with a fix. Colour-dependent vetoes (brown shoes with a
 * black suit, for example) are rules, not data, and live in the engine.
 */
export interface Veto {
  id: string;
  school: 'consensus' | 'one-school' | 'heuristic';
  /** Every listed garment id (or tag prefixed with '#') must be present for the veto to fire. */
  all: readonly string[];
  note: string;
}

export const VETOES: readonly Veto[] = [
  { id: 'tailoring-with-athletic', school: 'consensus', all: ['#tailored-jacket', '#athletic'],
    note: 'Tailored jackets and athletic pieces pull in opposite directions; sources call it fashion, not classic menswear.' },
  { id: 'dress-shoe-with-lounge', school: 'heuristic', all: ['#dress-shoe', 'sweatpants'],
    note: 'Leather and suede shoes are too formal for sweatpants.' },
  { id: 'suit-with-canvas-sneaker', school: 'consensus', all: ['suit', 'canvas-sneaker'],
    note: 'Canvas sneakers are too casual for a full suit.' },
  { id: 'suit-with-leather-sneaker', school: 'one-school', all: ['suit', 'leather-sneaker'],
    note: 'One school (Gentleman’s Gazette) rules out sneakers with a full suit; another (The Rake, MR PORTER) styles white leather sneakers with one.' },
  { id: 'oxford-with-jeans', school: 'one-school', all: ['oxford', 'jeans'],
    note: 'The cap-toe Oxford is the most formal shoe; most guides pair jeans with derbies, loafers or boots instead.' },
  { id: 'oxford-with-shorts', school: 'heuristic', all: ['oxford', 'shorts'],
    note: 'A cap-toe Oxford is far too formal for shorts.' },
  { id: 'overcoat-over-athleisure', school: 'heuristic', all: ['overcoat', 'sweatpants', 'running-sneaker'],
    note: 'A tailored overcoat over a full athleisure outfit mixes two codes.' },
  { id: 'three-way-spread', school: 'heuristic', all: ['wool-trousers', 'chore-jacket', 'leather-sneaker'],
    note: 'Wool trousers, a chore jacket and sneakers pull three ways at once.' },
];

/** Explicit whitelist (one school, widely shown): the classic smart-casual high-low. */
export const WHITELIST: readonly { id: string; all: readonly string[]; note: string }[] = [
  { id: 'high-low-jeans', all: ['unstructured-blazer', 'jeans', 'leather-sneaker'], note: 'One tailored piece lifts a casual base.' },
  { id: 'high-low-chinos', all: ['unstructured-blazer', 'chinos', 'leather-sneaker'], note: 'One tailored piece lifts a casual base.' },
];
