/**
 * Fabric colour library: v1 (Western menswear, solid colours). 50 colours.
 *
 * Sources: docs/reports/Menswear catalogue and pairing rules.md (decisions D1, D7, D8, D13, D15,
 * 2026-12-08) and docs/reports/Menswear catalogue retail audit.md (D23–D27, 2026-12-10), both
 * logged in docs/decisions.md. Mid Blue and Red are ESTIMATES from retail names, not yet
 * sampled from product photos. Values are REPRESENTATIVE screen colours, not brand
 * matches: real fabrics vary by brand, dye lot and light. Hex values are anchored to Pantone
 * TCX references from a community dataset where possible; several are marked ESTIMATE in the
 * report because Pantone's menswear names are often wrong for the garment.
 *
 * `oklch` is the value the app renders. It was derived from `hex` with src/color/convert.ts
 * (L and C to 3 decimals, h to the degree); the data test checks the two agree within 1/255
 * and that every colour sits inside sRGB.
 *
 * Field meanings (used by the pairing engine; see docs/styling-rules.md):
 *  - family:        stylist groups (neutrals, blues, earth, statement)
 *  - shopperFamily: the groups shop filters use (navy is a blue); search lists a whole family
 *                   for a family word such as "green" (D27)
 *  - roles:
 *      neutral      counts toward neutral anchoring (R1)
 *      earth        brown, olive and khaki family (tonal-earth naming, R10)
 *      denim        enables the denim rules (R5)
 *      accent       the one statement colour allowed per outfit (R1, R6)
 *      soft-accent  pastels: neither a neutral nor the one accent (D1)
 *      leather      smooth shoe leather colours
 *      suede        suede shoe colours (D6)
 *  - temperature:   warm / cool / neutral; a formality signal (N9) and the opt-in
 *                   Temperature-matched option (R3)
 *  - formalityBias: −1 pulls an outfit casual, +1 pulls it formal (R7, N9). Product heuristic.
 *  - aliases:       other names for the same swatch (retailer names, retired ids), lower case.
 *                   Search, the URL decoder and explanations accept them (D13).
 */

export type OklchTuple = readonly [l: number, c: number, h: number];

export type ColorFamily = 'core-neutral' | 'blue' | 'earth' | 'statement';
export type ColorRole =
  | 'neutral'
  | 'earth'
  | 'denim'
  | 'accent'
  | 'soft-accent'
  | 'leather'
  | 'suede';
export type Temperature = 'warm' | 'cool' | 'neutral';

/** The colour groups shoppers know from shop filters (navy is a blue here, not a neutral). D27. */
export const SHOPPER_FAMILIES = [
  'white-cream',
  'grey-black',
  'blue',
  'beige-brown',
  'green',
  'pink-red',
  'yellow-orange',
  'purple',
] as const;
export type ShopperFamily = (typeof SHOPPER_FAMILIES)[number];

export interface FabricColor {
  id: string;
  name: string;
  oklch: OklchTuple;
  hex: string;
  family: ColorFamily;
  roles: readonly ColorRole[];
  temperature: Temperature;
  formalityBias: -1 | 0 | 1;
  aliases: readonly string[];
  shopperFamily: ShopperFamily;
}

export const COLORS = [
  // ---------- Core neutrals ----------
  { id: 'optic-white', name: 'Optic White', oklch: [0.968, 0.007, 116], hex: '#f4f5f0', family: 'core-neutral', roles: ['neutral'], temperature: 'neutral', formalityBias: 0, aliases: ['white', 'snow'], shopperFamily: 'white-cream' },
  { id: 'cream', name: 'Cream', oklch: [0.943, 0.036, 91], hex: '#f5ecd2', family: 'core-neutral', roles: ['neutral'], temperature: 'warm', formalityBias: 0, aliases: ['ivory', 'off-white', 'off white', 'parchment', 'tofu', 'pearl'], shopperFamily: 'white-cream' },
  { id: 'ecru', name: 'Ecru', oklch: [0.892, 0.032, 83], hex: '#e6dac4', family: 'core-neutral', roles: ['neutral'], temperature: 'warm', formalityBias: 0, aliases: ['undyed', 'natural', 'bone'], shopperFamily: 'white-cream' },
  { id: 'light-grey', name: 'Light Grey', oklch: [0.826, 0.002, 248], hex: '#c5c6c7', family: 'core-neutral', roles: ['neutral'], temperature: 'neutral', formalityBias: 0, aliases: ['heather-grey', 'heather grey', 'pale grey', 'grey melange', 'dove grey', 'pearl grey', 'ash', 'silver'], shopperFamily: 'grey-black' },
  { id: 'mid-grey', name: 'Mid Grey', oklch: [0.606, 0.004, 355], hex: '#848182', family: 'core-neutral', roles: ['neutral', 'suede'], temperature: 'neutral', formalityBias: 0, aliases: ['grey flannel', 'grey', 'pewter'], shopperFamily: 'grey-black' },
  { id: 'charcoal', name: 'Charcoal', oklch: [0.387, 0.005, 271], hex: '#434447', family: 'core-neutral', roles: ['neutral'], temperature: 'neutral', formalityBias: 1, aliases: ['dark grey', 'anthracite', 'granite', 'gunmetal', 'onyx grey', 'graphite'], shopperFamily: 'grey-black' },
  { id: 'black', name: 'Black', oklch: [0.223, 0.004, 286], hex: '#1b1b1d', family: 'core-neutral', roles: ['neutral', 'leather', 'suede'], temperature: 'neutral', formalityBias: 1, aliases: ['jet', 'jet black'], shopperFamily: 'grey-black' },
  { id: 'navy', name: 'Navy', oklch: [0.288, 0.05, 266], hex: '#1f2a44', family: 'core-neutral', roles: ['neutral', 'suede'], temperature: 'cool', formalityBias: 1, aliases: ['ink', 'midnight', 'dark navy', 'navy blue', 'inkwell', 'nocturne', 'dark ink', 'replica blue'], shopperFamily: 'blue' },

  // ---------- Blues and denim ----------
  { id: 'light-blue', name: 'Light Blue', oklch: [0.881, 0.03, 240], hex: '#c7dbea', family: 'blue', roles: ['neutral'], temperature: 'cool', formalityBias: 0, aliases: ['oxford-blue', 'oxford blue', 'pale blue', 'powder blue', 'baby blue'], shopperFamily: 'blue' },
  { id: 'sky-blue', name: 'Sky Blue', oklch: [0.795, 0.035, 254], hex: '#adbed3', family: 'blue', roles: ['neutral'], temperature: 'cool', formalityBias: 0, aliases: ['sky'], shopperFamily: 'blue' },
  { id: 'chambray', name: 'Chambray', oklch: [0.764, 0.051, 257], hex: '#9eb4d3', family: 'blue', roles: ['neutral'], temperature: 'cool', formalityBias: -1, aliases: [], shopperFamily: 'blue' },
  { id: 'cornflower', name: 'Cornflower', oklch: [0.656, 0.089, 262], hex: '#7391c8', family: 'blue', roles: ['accent'], temperature: 'cool', formalityBias: 0, aliases: ['french blue'], shopperFamily: 'blue' },
  { id: 'mid-blue', name: 'Mid Blue', oklch: [0.451, 0.104, 262], hex: '#34548f', family: 'blue', roles: ['accent'], temperature: 'cool', formalityBias: 0, aliases: ['medium blue'], shopperFamily: 'blue' },
  { id: 'light-wash', name: 'Light Wash', oklch: [0.69, 0.062, 245], hex: '#7ba0c0', family: 'blue', roles: ['neutral', 'denim'], temperature: 'cool', formalityBias: -1, aliases: ['stonewash'], shopperFamily: 'blue' },
  { id: 'mid-wash', name: 'Mid Wash', oklch: [0.498, 0.074, 260], hex: '#4a638d', family: 'blue', roles: ['neutral', 'denim'], temperature: 'cool', formalityBias: 0, aliases: ['medium wash'], shopperFamily: 'blue' },
  { id: 'dark-wash', name: 'Dark Wash', oklch: [0.39, 0.046, 257], hex: '#35465e', family: 'blue', roles: ['neutral', 'denim'], temperature: 'cool', formalityBias: 0, aliases: [], shopperFamily: 'blue' },
  { id: 'indigo-rinse', name: 'Indigo Rinse', oklch: [0.334, 0.065, 261], hex: '#233658', family: 'blue', roles: ['neutral', 'denim'], temperature: 'cool', formalityBias: 1, aliases: ['raw denim', 'dark indigo', 'rinse', 'raw indigo', 'indigo'], shopperFamily: 'blue' },
  { id: 'washed-black', name: 'Washed Black', oklch: [0.3, 0.01, 261], hex: '#2b2e33', family: 'blue', roles: ['neutral', 'denim'], temperature: 'neutral', formalityBias: 0, aliases: ['black denim'], shopperFamily: 'grey-black' },
  { id: 'slate', name: 'Slate', oklch: [0.549, 0.03, 259], hex: '#677283', family: 'blue', roles: ['neutral'], temperature: 'cool', formalityBias: 0, aliases: ['blue-grey', 'blue grey', 'dark slate'], shopperFamily: 'blue' },

  // ---------- Earth neutrals and browns (light to dark) ----------
  { id: 'stone', name: 'Stone', oklch: [0.84, 0.037, 89], hex: '#d4cab0', family: 'earth', roles: ['neutral', 'earth', 'suede'], temperature: 'warm', formalityBias: 0, aliases: ['putty', 'oatmeal', 'oat'], shopperFamily: 'beige-brown' },
  { id: 'sand', name: 'Sand', oklch: [0.809, 0.052, 83], hex: '#d1be9b', family: 'earth', roles: ['neutral', 'earth', 'suede'], temperature: 'warm', formalityBias: 0, aliases: ['beige', 'fawn', 'biscuit', 'light beige'], shopperFamily: 'beige-brown' },
  { id: 'khaki', name: 'Khaki', oklch: [0.745, 0.039, 79], hex: '#baaa91', family: 'earth', roles: ['neutral', 'earth'], temperature: 'warm', formalityBias: 0, aliases: [], shopperFamily: 'beige-brown' },
  { id: 'camel', name: 'Camel', oklch: [0.649, 0.082, 60], hex: '#b4835b', family: 'earth', roles: ['neutral', 'earth'], temperature: 'warm', formalityBias: 0, aliases: [], shopperFamily: 'beige-brown' },
  { id: 'tan', name: 'Tan', oklch: [0.592, 0.085, 58], hex: '#a47149', family: 'earth', roles: ['earth', 'leather', 'suede'], temperature: 'warm', formalityBias: -1, aliases: ['caramel', 'light brown'], shopperFamily: 'beige-brown' },
  { id: 'snuff', name: 'Snuff', oklch: [0.55, 0.058, 60], hex: '#8b6a4f', family: 'earth', roles: ['earth', 'suede'], temperature: 'warm', formalityBias: -1, aliases: [], shopperFamily: 'beige-brown' },
  { id: 'taupe', name: 'Taupe', oklch: [0.529, 0.029, 36], hex: '#7b6660', family: 'earth', roles: ['neutral', 'earth', 'suede'], temperature: 'warm', formalityBias: 0, aliases: ['grey-brown', 'mushroom', 'mole'], shopperFamily: 'beige-brown' },
  { id: 'saddle', name: 'Saddle', oklch: [0.522, 0.103, 53], hex: '#97572b', family: 'earth', roles: ['earth', 'leather'], temperature: 'warm', formalityBias: 0, aliases: ['cognac'], shopperFamily: 'beige-brown' },
  { id: 'tobacco', name: 'Tobacco', oklch: [0.468, 0.061, 54], hex: '#755139', family: 'earth', roles: ['neutral', 'earth', 'leather', 'suede'], temperature: 'warm', formalityBias: 0, aliases: ['mid brown', 'walnut', 'chili', 'chestnut', 'medium brown', 'teak'], shopperFamily: 'beige-brown' },
  { id: 'chocolate', name: 'Chocolate', oklch: [0.395, 0.045, 37], hex: '#5c3e35', family: 'earth', roles: ['neutral', 'earth', 'leather', 'suede'], temperature: 'warm', formalityBias: 0, aliases: ['dark brown', 'mahogany', 'cocoa', 'mocha', 'bitter chocolate', 'cola', 'cigar', 'brown'], shopperFamily: 'beige-brown' },
  { id: 'espresso', name: 'Espresso', oklch: [0.329, 0.022, 27], hex: '#40312f', family: 'earth', roles: ['neutral', 'earth', 'leather', 'suede'], temperature: 'warm', formalityBias: 0, aliases: ['coffee', 'very dark brown'], shopperFamily: 'beige-brown' },
  { id: 'olive', name: 'Olive', oklch: [0.509, 0.055, 116], hex: '#646a45', family: 'earth', roles: ['neutral', 'earth', 'suede'], temperature: 'warm', formalityBias: 0, aliases: ['olive green', 'khaki green', 'military green', 'dark khaki', 'army green'], shopperFamily: 'green' },
  { id: 'moss', name: 'Moss', oklch: [0.616, 0.057, 113], hex: '#858961', family: 'earth', roles: ['neutral', 'earth'], temperature: 'warm', formalityBias: -1, aliases: [], shopperFamily: 'green' },

  // ---------- Statement and accent ----------
  { id: 'sage', name: 'Sage', oklch: [0.774, 0.039, 130], hex: '#adbba1', family: 'statement', roles: ['accent'], temperature: 'cool', formalityBias: -1, aliases: ['sage green'], shopperFamily: 'green' },
  { id: 'forest', name: 'Forest', oklch: [0.425, 0.048, 167], hex: '#335749', family: 'statement', roles: ['accent'], temperature: 'cool', formalityBias: 0, aliases: ['bottle green', 'hunter green', 'dark green', 'evergreen', 'dark evergreen', 'pine green'], shopperFamily: 'green' },
  { id: 'teal', name: 'Teal', oklch: [0.577, 0.064, 201], hex: '#478589', family: 'statement', roles: ['accent'], temperature: 'cool', formalityBias: 0, aliases: [], shopperFamily: 'green' },
  { id: 'petrol', name: 'Petrol', oklch: [0.362, 0.049, 207], hex: '#18454b', family: 'statement', roles: ['accent'], temperature: 'cool', formalityBias: 0, aliases: ['deep teal', 'midnight teal'], shopperFamily: 'green' },
  { id: 'pale-pink', name: 'Pale Pink', oklch: [0.908, 0.038, 5], hex: '#f8d7dd', family: 'statement', roles: ['soft-accent'], temperature: 'warm', formalityBias: 0, aliases: ['blush'], shopperFamily: 'pink-red' },
  { id: 'dusty-pink', name: 'Dusty Pink', oklch: [0.798, 0.05, 21], hex: '#dcb1af', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: -1, aliases: ['dusty rose', 'antique rose', 'mauve', 'rose'], shopperFamily: 'pink-red' },
  { id: 'lavender', name: 'Lavender', oklch: [0.837, 0.029, 319], hex: '#d2c4d6', family: 'statement', roles: ['soft-accent'], temperature: 'cool', formalityBias: 0, aliases: ['lilac'], shopperFamily: 'purple' },
  { id: 'salmon', name: 'Salmon', oklch: [0.736, 0.074, 45], hex: '#d29b83', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: -1, aliases: [], shopperFamily: 'pink-red' },
  { id: 'coral', name: 'Coral', oklch: [0.73, 0.119, 27], hex: '#e9897e', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: -1, aliases: [], shopperFamily: 'pink-red' },
  { id: 'terracotta', name: 'Terracotta', oklch: [0.621, 0.116, 31], hex: '#c26a5a', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: -1, aliases: [], shopperFamily: 'pink-red' },
  { id: 'rust', name: 'Rust', oklch: [0.57, 0.131, 44], hex: '#b55a30', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: 0, aliases: ['henna', 'cinnamon'], shopperFamily: 'pink-red' },
  { id: 'brick', name: 'Brick', oklch: [0.522, 0.116, 34], hex: '#a14d3a', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: 0, aliases: [], shopperFamily: 'pink-red' },
  { id: 'red', name: 'Red', oklch: [0.483, 0.166, 22], hex: '#a82630', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: -1, aliases: ['true red'], shopperFamily: 'pink-red' },
  { id: 'burgundy', name: 'Burgundy', oklch: [0.384, 0.075, 5], hex: '#64313e', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: 0, aliases: ['wine', 'maroon', 'bordeaux', 'wine red', 'garnet', 'dark red'], shopperFamily: 'pink-red' },
  { id: 'oxblood', name: 'Oxblood', oklch: [0.416, 0.078, 14], hex: '#70393f', family: 'statement', roles: ['accent', 'leather'], temperature: 'warm', formalityBias: 0, aliases: ['cordovan'], shopperFamily: 'pink-red' },
  { id: 'mustard', name: 'Mustard', oklch: [0.705, 0.118, 80], hex: '#c6973f', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: -1, aliases: [], shopperFamily: 'yellow-orange' },
  { id: 'ochre', name: 'Ochre', oklch: [0.773, 0.102, 82], hex: '#d6af66', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: -1, aliases: ['butterscotch', 'pale gold', 'gold'], shopperFamily: 'yellow-orange' },
  { id: 'aubergine', name: 'Aubergine', oklch: [0.317, 0.056, 344], hex: '#462639', family: 'statement', roles: ['accent'], temperature: 'cool', formalityBias: 0, aliases: ['eggplant', 'plum'], shopperFamily: 'purple' },
] as const satisfies readonly FabricColor[];

export type ColorId = (typeof COLORS)[number]['id'];

export const COLOR_BY_ID: ReadonlyMap<ColorId, FabricColor> = new Map(
  COLORS.map((c) => [c.id, c] as const),
);

/** Dark accents may sit on a large garment (R1 exception). */
export const DARK_ACCENTS: readonly ColorId[] = ['burgundy', 'oxblood', 'forest', 'petrol', 'aubergine'];

/** Case and spacing ignored; the US "gray" reads as "grey". */
export const normalise = (name: string): string =>
  name.trim().toLowerCase().replace(/\s+/g, ' ').replace(/\bgray\b/g, 'grey');

const BY_NAME: ReadonlyMap<string, ColorId> = new Map(
  COLORS.flatMap((c) =>
    [c.id, c.name, ...c.aliases].map((n) => [normalise(n), c.id] as const),
  ),
);

/** Look up a colour by id, display name or alias (case and spacing ignored). */
export function resolveColorName(name: string): ColorId | undefined {
  return BY_NAME.get(normalise(name));
}

/** Names a visitor may type that the app itself never shows (D57): they only lead to the colour. */
export const SEARCH_ONLY_NAMES: ReadonlySet<string> = new Set([
  'cognac',
  'wine',
  'wine red',
  'bordeaux',
]);
