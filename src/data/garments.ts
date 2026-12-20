/**
 * Garment taxonomy and formality: v1 (Western menswear). 29 garments.
 *
 * Sources: docs/reports/Menswear catalogue and pairing rules.md (D3, D5, D6, D10, D11,
 * 2026-12-08) and docs/reports/Menswear catalogue retail audit.md (D17–D22, D28, 2026-12-10),
 * both logged in docs/decisions.md.
 *
 * Formality scale (a product definition informed by sources, not an industry standard):
 *   1 Lounge / athleisure · 2 Casual · 3 Smart casual · 4 Business casual · 5 Business formal
 * Levels 3 and 4 overlap in real life; each occasion accepts a window (styling-rules.md, Occasion).
 *
 * Colour lists answer two questions with different evidence (D17):
 *  - Can you pick it? A RETAIL FACT. `colors` (common: "Usual for a …" in the picker) and
 *    `rareColors` (real but less common: "Less common") are everything mainstream shops sell.
 *  - Does the app suggest it? An AUTHORITY CLAIM. Everything sold is suggested, except
 *    `pickOnlyColors`: owned by many, advised against by the sources (a black suit, a navy
 *    formal shirt). The engine never proposes them; when you enter one, it is scored, not blocked.
 *  - peakColors: only these reach `formality.max`; every other colour tops out one step
 *    lower (e.g. a formal shirt reaches 5 only in white, light blue, pale pink or cream).
 *    Omitted means every colour reaches the max. A pick-only colour is never a peak colour.
 * Rare colours cost a little in ranking, so common ones come first.
 *
 * Names (D28): `name` is the plain name shoppers use in every market ("Formal shirt"), at most
 * 21 characters to fit the design's field; `term` is the precise menswear term ("Dress shirt");
 * `plural` serves sentences; `tell` is a one-line visible check for garments people confuse.
 * Ids never change, so links and saved outfits keep working.
 *
 * A piece the user owns may be any library colour (D31): these lists only shape what the app
 * suggests and what the picker shows first. `otherColors` is the rest, behind "Show N more".
 *
 * Slots are data, so later catalogues can add slots. A garment can fill several slots through
 * `covers`: the suit is one garment covering Layer and Bottom, so a mismatched suit can't exist.
 */
import { COLORS, SHOPPER_FAMILIES } from './colors';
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
  /** The plain name shoppers use, shown first and used in sentences ("Formal shirt"). D28. */
  name: string;
  /** The precise menswear term, shown after the name ("Dress shirt"). */
  term: string;
  /** The plain name's plural, for sentences ("Formal shirts aren't usually green"). */
  plural: string;
  /** One visible check that tells it from a garment people confuse it with. */
  tell?: string;
  /** The slot the garment is picked from. */
  slot: SlotId;
  /** Every slot the garment fills, including `slot`. Omitted means just `slot`. */
  covers?: readonly SlotId[];
  formality: { min: Formality; max: Formality };
  tags: readonly string[];
  colors: readonly ColorId[];
  rareColors?: readonly ColorId[];
  /** Sold, so the picker offers them, but never suggested by the engine. A subset of the above. */
  pickOnlyColors?: readonly ColorId[];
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
  { id: 'crew-tee', name: 'T-shirt', term: 'Crew-neck tee', plural: 'T-shirts', slot: 'top', formality: { min: 1, max: 2 }, tags: ['knit', 'casual'], catalog: M,
    colors: ['optic-white', 'black', 'navy', 'light-grey', 'ecru', 'charcoal'],
    rareColors: ['cream', 'mid-grey', 'stone', 'sand', 'khaki', 'olive', 'moss', 'slate', 'sky-blue', 'sage', 'forest', 'teal', 'petrol', 'rust', 'terracotta', 'brick', 'red', 'coral', 'salmon', 'mustard', 'ochre', 'burgundy', 'dusty-pink', 'pale-pink'],
    pickOnlyColors: ['red'] },
  { id: 'sweatshirt', name: 'Sweatshirt', term: 'Crew-neck sweatshirt', plural: 'sweatshirts', slot: 'top', formality: { min: 1, max: 2 }, tags: ['knit', 'casual'], catalog: M,
    tell: 'Smooth outside, fleecy inside. Visible knitted stitches make it a sweater.',
    colors: ['light-grey', 'navy', 'black', 'ecru', 'charcoal'],
    rareColors: ['mid-grey', 'stone', 'chocolate', 'olive', 'forest', 'sage', 'burgundy', 'rust', 'dusty-pink'] },
  { id: 'polo', name: 'Polo shirt', term: 'Piqué polo', plural: 'polo shirts', slot: 'top', formality: { min: 2, max: 3 }, tags: ['knit', 'collared'], catalog: M,
    colors: ['optic-white', 'navy', 'light-grey', 'light-blue', 'forest', 'black'],
    rareColors: ['charcoal', 'sand', 'chocolate', 'olive', 'sky-blue', 'cornflower', 'sage', 'teal', 'pale-pink', 'dusty-pink', 'lavender', 'salmon', 'coral', 'terracotta', 'red', 'burgundy'],
    pickOnlyColors: ['red'] },
  { id: 'ocbd', name: 'Casual shirt', term: 'Oxford button-down', plural: 'casual shirts', slot: 'top', formality: { min: 2, max: 4 }, tags: ['woven', 'collared'], catalog: M,
    tell: 'Buttons on the collar tips and a slightly bumpy, matte cloth. No collar buttons and smooth cloth make it a formal shirt.',
    colors: ['optic-white', 'light-blue', 'pale-pink', 'ecru'],
    rareColors: ['sky-blue', 'chambray', 'cornflower', 'slate', 'charcoal', 'black', 'taupe', 'dusty-pink', 'sage', 'coral', 'navy', 'olive', 'forest', 'burgundy'],
    pickOnlyColors: ['black'] },
  { id: 'dress-shirt', name: 'Formal shirt', term: 'Dress shirt', plural: 'formal shirts', slot: 'top', formality: { min: 3, max: 5 }, tags: ['woven', 'collared', 'formal-shirt'], catalog: M,
    tell: 'A plain collar with no buttons on the tips, and smooth or slightly shiny cloth.',
    colors: ['optic-white', 'light-blue', 'pale-pink'],
    rareColors: ['cream', 'sky-blue', 'cornflower', 'lavender', 'chambray', 'coral', 'burgundy', 'navy', 'black', 'forest'],
    pickOnlyColors: ['navy', 'black', 'forest'],
    peakColors: ['optic-white', 'light-blue', 'pale-pink', 'cream'] },
  { id: 'crew-knit', name: 'Sweater', term: 'Crew-neck jumper', plural: 'sweaters', slot: 'top', formality: { min: 2, max: 4 }, tags: ['knit'], catalog: M,
    tell: 'Knitted, with visible stitches.',
    colors: ['navy', 'light-grey', 'mid-grey', 'charcoal', 'black', 'ecru', 'camel', 'chocolate', 'forest'],
    rareColors: ['cream', 'stone', 'sand', 'tobacco', 'olive', 'moss', 'slate', 'sky-blue', 'cornflower', 'mid-blue', 'sage', 'teal', 'petrol', 'rust', 'brick', 'red', 'terracotta', 'mustard', 'ochre', 'burgundy', 'aubergine', 'dusty-pink', 'lavender'],
    pickOnlyColors: ['red'] },

  // ---------- Bottom ----------
  { id: 'sweatpants', name: 'Joggers', term: 'Sweatpants', plural: 'joggers', slot: 'bottom', formality: { min: 1, max: 1 }, tags: ['knit', 'athletic'], catalog: M,
    colors: ['light-grey', 'charcoal', 'black', 'navy', 'olive'],
    rareColors: ['optic-white', 'ecru', 'sand', 'mid-grey', 'chocolate'] },
  { id: 'shorts', name: 'Shorts', term: 'Chino shorts', plural: 'shorts', slot: 'bottom', formality: { min: 1, max: 2 }, tags: ['woven', 'cotton', 'casual'], catalog: M,
    colors: ['stone', 'khaki', 'navy', 'olive', 'ecru'],
    rareColors: ['optic-white', 'sand', 'light-grey', 'mid-grey', 'black', 'chambray', 'sage', 'dusty-pink', 'salmon', 'coral'] },
  { id: 'jeans', name: 'Jeans', term: 'Five-pocket jeans', plural: 'jeans', slot: 'bottom', formality: { min: 2, max: 3 }, tags: ['denim'], catalog: M,
    colors: ['indigo-rinse', 'dark-wash', 'mid-wash', 'light-wash', 'washed-black'],
    rareColors: ['black', 'mid-grey', 'charcoal', 'optic-white', 'ecru'] },
  { id: 'chinos', name: 'Chinos', term: 'Cotton chinos', plural: 'chinos', slot: 'bottom', formality: { min: 2, max: 4 }, tags: ['woven', 'cotton'], catalog: M,
    tell: 'Sturdy cotton and no pressed crease.',
    colors: ['stone', 'sand', 'khaki', 'navy', 'olive', 'ecru', 'black'],
    rareColors: ['optic-white', 'cream', 'taupe', 'camel', 'light-grey', 'mid-grey', 'charcoal', 'slate', 'moss', 'sage', 'tobacco', 'chocolate', 'espresso', 'forest', 'petrol', 'rust', 'brick', 'red', 'salmon', 'coral', 'burgundy'],
    pickOnlyColors: ['red'] },
  { id: 'linen-trousers', name: 'Linen trousers', term: 'Linen trousers', plural: 'linen trousers', slot: 'bottom', formality: { min: 2, max: 3 }, tags: ['woven', 'linen'], catalog: M,
    tell: 'Airy cloth that creases as soon as you sit.',
    colors: ['stone', 'sand', 'ecru', 'cream', 'optic-white', 'navy', 'olive', 'khaki', 'black'],
    rareColors: ['light-grey', 'taupe', 'chocolate', 'sage'] },
  { id: 'wool-trousers', name: 'Formal trousers', term: 'Tailored wool trousers', plural: 'formal trousers', slot: 'bottom', formality: { min: 3, max: 5 }, tags: ['tailored', 'wool'], catalog: M,
    tell: 'Fine, drapey cloth with a pressed crease. Office trousers in blended fabric count too.',
    colors: ['mid-grey', 'charcoal', 'light-grey', 'navy', 'black', 'taupe', 'sand', 'stone', 'cream', 'khaki'],
    rareColors: ['olive', 'tobacco', 'chocolate', 'espresso', 'mid-blue'],
    pickOnlyColors: ['mid-blue'],
    peakColors: ['charcoal', 'navy', 'mid-grey'] },

  // ---------- Layer (optional slot: "none" is valid) ----------
  { id: 'suit', name: 'Suit', term: 'Two-piece suit', plural: 'suits', slot: 'layer', covers: ['layer', 'bottom'], formality: { min: 4, max: 5 }, tags: ['tailored', 'tailored-jacket', 'wool'], catalog: M,
    tell: 'Jacket and trousers sold together in the same cloth.',
    colors: ['navy', 'charcoal', 'mid-grey', 'black'],
    rareColors: ['light-grey', 'taupe', 'stone', 'sand', 'cream', 'chocolate', 'espresso', 'olive', 'forest', 'mid-blue', 'burgundy'],
    pickOnlyColors: ['black', 'mid-blue', 'burgundy'],
    peakColors: ['navy', 'charcoal', 'mid-grey'] },
  { id: 'sport-coat', name: 'Structured blazer', term: 'Sport coat', plural: 'structured blazers', slot: 'layer', formality: { min: 3, max: 4 }, tags: ['tailored', 'tailored-jacket', 'structured'], catalog: M,
    tell: 'Firm, padded shoulders and a full lining.',
    colors: ['navy', 'charcoal', 'mid-grey', 'camel', 'black'],
    rareColors: ['stone', 'sand', 'cream', 'olive', 'tobacco', 'chocolate', 'forest', 'mid-blue', 'burgundy'],
    pickOnlyColors: ['black', 'mid-blue'] },
  { id: 'unstructured-blazer', name: 'Soft blazer', term: 'Unstructured blazer', plural: 'soft blazers', slot: 'layer', formality: { min: 3, max: 4 }, tags: ['tailored', 'tailored-jacket'], catalog: M,
    tell: 'Shoulders that follow your own; light, almost like a cardigan.',
    colors: ['navy', 'charcoal', 'mid-grey', 'camel', 'stone', 'olive', 'black'],
    rareColors: ['sand', 'cream', 'slate', 'mid-blue', 'tobacco', 'forest', 'burgundy'],
    pickOnlyColors: ['black', 'mid-blue'] },
  { id: 'chore-jacket', name: 'Chore jacket', term: 'Workwear chore jacket', plural: 'chore jackets', slot: 'layer', formality: { min: 2, max: 3 }, tags: ['workwear', 'casual'], catalog: M,
    tell: 'Big pockets at the hips and a boxy cut. An overshirt (chest pockets only) isn’t listed yet, so pick this.',
    colors: ['navy', 'indigo-rinse', 'ecru', 'olive', 'stone', 'tobacco'],
    rareColors: ['khaki', 'sand', 'camel', 'charcoal', 'moss', 'slate', 'forest', 'rust', 'black'] },
  { id: 'denim-jacket', name: 'Denim jacket', term: 'Trucker jacket', plural: 'denim jackets', slot: 'layer', formality: { min: 2, max: 2 }, tags: ['denim', 'casual'], catalog: M,
    colors: ['light-wash', 'mid-wash', 'dark-wash', 'indigo-rinse'],
    rareColors: ['washed-black', 'black', 'ecru', 'optic-white'] },
  { id: 'bomber', name: 'Bomber jacket', term: 'Bomber jacket', plural: 'bomber jackets', slot: 'layer', formality: { min: 1, max: 2 }, tags: ['casual'], catalog: M,
    colors: ['black', 'navy', 'olive'],
    rareColors: ['charcoal', 'slate', 'khaki', 'stone', 'sand', 'chocolate', 'forest', 'burgundy'] },
  { id: 'overcoat', name: 'Overcoat', term: 'Long wool overcoat', plural: 'overcoats', slot: 'layer', formality: { min: 3, max: 4 }, tags: ['coat', 'wool'], catalog: M,
    colors: ['camel', 'navy', 'charcoal', 'mid-grey', 'black'],
    rareColors: ['stone', 'olive', 'chocolate', 'espresso', 'forest'] },

  // ---------- Footwear ----------
  { id: 'oxford', name: 'Closed formal lace-up', term: 'Cap-toe Oxford', plural: 'closed formal lace-ups', slot: 'footwear', formality: { min: 4, max: 5 }, tags: ['dress-shoe', 'smooth-leather', 'laced'], catalog: M,
    tell: 'The lace flaps are sewn under the front in a closed V. Brogues follow the same test.',
    allowedRoles: ['leather'],
    colors: ['black', 'espresso', 'chocolate'],
    rareColors: ['oxblood', 'tobacco', 'saddle'],
    peakColors: ['black', 'espresso', 'chocolate'] },
  { id: 'derby', name: 'Open formal lace-up', term: 'Derby', plural: 'open formal lace-ups', slot: 'footwear', formality: { min: 3, max: 5 }, tags: ['dress-shoe', 'smooth-leather', 'laced'], catalog: M,
    tell: 'The lace flaps sit on top of the front and open like wings.',
    allowedRoles: ['leather'],
    colors: ['black', 'espresso', 'chocolate', 'tobacco'],
    rareColors: ['oxblood', 'saddle', 'tan'],
    peakColors: ['black', 'espresso', 'chocolate'] },
  { id: 'penny-loafer', name: 'Leather loafer', term: 'Penny loafer', plural: 'leather loafers', slot: 'footwear', formality: { min: 3, max: 4 }, tags: ['dress-shoe', 'smooth-leather', 'slip-on'], catalog: M,
    tell: 'Smooth, polished leather.',
    allowedRoles: ['leather'],
    colors: ['espresso', 'chocolate', 'tobacco', 'oxblood', 'saddle'],
    rareColors: ['black', 'tan'] },
  { id: 'chelsea-boot', name: 'Leather Chelsea boot', term: 'Chelsea boot', plural: 'leather Chelsea boots', slot: 'footwear', formality: { min: 3, max: 5 }, tags: ['dress-shoe', 'smooth-leather', 'boot'], catalog: M,
    tell: 'No laces, stretchy side panels, smooth leather.',
    allowedRoles: ['leather'],
    colors: ['black', 'espresso', 'chocolate'],
    rareColors: ['tobacco', 'saddle'],
    peakColors: ['black', 'espresso', 'chocolate'] },
  { id: 'suede-loafer', name: 'Suede loafer', term: 'Suede loafer', plural: 'suede loafers', slot: 'footwear', formality: { min: 2, max: 4 }, tags: ['dress-shoe', 'suede', 'slip-on'], catalog: M,
    tell: 'Soft, brushed, matte leather.',
    allowedRoles: ['suede'],
    colors: ['chocolate', 'snuff', 'tobacco', 'navy', 'taupe'],
    rareColors: ['espresso', 'sand', 'mid-grey', 'tan', 'black'],
    peakColors: ['chocolate', 'tobacco', 'navy', 'espresso', 'black'] },
  { id: 'suede-chelsea', name: 'Suede Chelsea boot', term: 'Suede Chelsea boot', plural: 'suede Chelsea boots', slot: 'footwear', formality: { min: 2, max: 4 }, tags: ['dress-shoe', 'suede', 'boot'], catalog: M,
    tell: 'No laces, stretchy side panels, brushed suede.',
    allowedRoles: ['suede'],
    colors: ['chocolate', 'snuff', 'tobacco', 'taupe'],
    rareColors: ['espresso', 'navy', 'sand', 'mid-grey', 'tan', 'black'],
    peakColors: ['chocolate', 'tobacco', 'navy', 'espresso', 'black'] },
  { id: 'chukka', name: 'Desert boot', term: 'Suede chukka', plural: 'desert boots', slot: 'footwear', formality: { min: 2, max: 4 }, tags: ['dress-shoe', 'suede', 'boot'], catalog: M,
    tell: 'Laces with two or three pairs of holes. Leather desert boots: pick this and the nearest colour.',
    allowedRoles: ['suede'],
    colors: ['snuff', 'sand', 'chocolate', 'tobacco'],
    rareColors: ['stone', 'taupe', 'tan', 'espresso', 'olive', 'navy', 'mid-grey', 'black'],
    peakColors: ['chocolate', 'tobacco', 'espresso', 'navy'] },
  { id: 'leather-sneaker', name: 'Leather sneaker', term: 'Leather trainer', plural: 'leather sneakers', slot: 'footwear', formality: { min: 1, max: 3 }, tags: ['sneaker'], catalog: M,
    tell: 'Smooth leather upper.',
    colors: ['optic-white', 'ecru', 'black'],
    rareColors: ['cream', 'light-grey', 'mid-grey', 'charcoal', 'navy', 'tobacco', 'burgundy'] },
  { id: 'canvas-sneaker', name: 'Canvas sneaker', term: 'Canvas trainer', plural: 'canvas sneakers', slot: 'footwear', formality: { min: 1, max: 2 }, tags: ['sneaker', 'canvas'], catalog: M,
    tell: 'Woven fabric upper with a rubber toe cap.',
    colors: ['optic-white', 'ecru', 'black', 'navy'],
    rareColors: ['mid-grey', 'olive', 'forest', 'burgundy'] },
  { id: 'running-sneaker', name: 'Running shoe', term: 'Running sneaker', plural: 'running shoes', slot: 'footwear', formality: { min: 1, max: 2 }, tags: ['sneaker', 'athletic'], catalog: M,
    tell: 'Mesh upper and a thick, shaped sole.',
    colors: ['optic-white', 'black', 'light-grey', 'navy', 'mid-grey'],
    rareColors: ['cream', 'charcoal', 'cornflower', 'forest', 'burgundy', 'salmon', 'coral'] },
];

/** Every slot a garment fills. */
export function coveredSlots(garment: GarmentDef): readonly SlotId[] {
  return garment.covers ?? [garment.slot];
}

/** Every colour the garment is sold in, as the picker offers them: common first, then rare. */
export function pickerColors(garment: GarmentDef): readonly ColorId[] {
  return [...garment.colors, ...(garment.rareColors ?? [])];
}

/**
 * Every library colour the picker doesn't list for a garment, for "Show N more colours" on a
 * piece the user owns (D31): grouped by shopper family, light to dark within each family.
 */
export function otherColors(garment: GarmentDef): readonly ColorId[] {
  const listed = new Set(pickerColors(garment));
  return COLORS.filter((c) => !listed.has(c.id))
    .sort(
      (a, b) =>
        SHOPPER_FAMILIES.indexOf(a.shopperFamily) - SHOPPER_FAMILIES.indexOf(b.shopperFamily) ||
        b.oklch[0] - a.oklch[0],
    )
    .map((c) => c.id);
}

/** The colours the engine may propose for a slot it fills: the picker's, minus pick-only (D17). */
export function suggestedColors(garment: GarmentDef): readonly ColorId[] {
  const pickOnly = garment.pickOnlyColors ?? [];
  return pickerColors(garment).filter((c) => !pickOnly.includes(c));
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
  { id: 'derby-with-shorts', school: 'one-school', all: ['derby', 'shorts'],
    note: 'Formal lace-ups are generally too formal for shorts; loafers are the dressier choice that works.' },
  { id: 'shorts-with-tailored-jacket', school: 'one-school', all: ['#tailored-jacket', 'shorts'],
    note: 'Traditional guides keep shorts away from blazers: where a jacket is expected, so are trousers.' },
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
