/**
 * Fabric colour library — v1 (Western menswear, solid colours).
 *
 * Values are REPRESENTATIVE, not brand-matched: real fabrics vary by brand, dye lot and light.
 * Every value was checked to sit inside the sRGB gamut (Dec 2026); keep the unit test that
 * asserts this (see CLAUDE.md → Testing). `hex` is the sRGB rendering of `oklch`, kept for
 * tests and documentation only — the app renders from `oklch`.
 *
 * Field meanings (used by the pairing engine; see docs/styling-rules.md):
 *  - family:      the four groups the UI shows
 *  - roles:       'neutral' counts toward neutral anchoring (R1); 'denim' enables the denim rules (R5);
 *                 'accent' is the one statement colour allowed per outfit (R1/R6);
 *                 'leather' marks colours footwear may take (R8–R11)
 *  - temperature: for the warm/cool rule (R3) — 'neutral' means it never counts as a crossing
 *  - formalityBias: −1 pushes an outfit casual (light wash, pastels), +1 pushes it formal (black, indigo rinse)
 */

export type OklchTuple = readonly [l: number, c: number, h: number];

export type ColorFamily = 'core-neutral' | 'earth-neutral' | 'denim-blue' | 'statement';
export type ColorRole = 'neutral' | 'earth' | 'denim' | 'accent' | 'leather';
export type Temperature = 'warm' | 'cool' | 'neutral';

export interface FabricColor {
  id: string;
  name: string;
  oklch: OklchTuple;
  hex: string;
  family: ColorFamily;
  roles: readonly ColorRole[];
  temperature: Temperature;
  formalityBias: -1 | 0 | 1;
}

export const COLORS = [
  // ---------- Core Neutrals ----------
  { id: 'optic-white', name: 'Optic White', oklch: [0.985, 0.002, 95], hex: '#fafaf9', family: 'core-neutral', roles: ['neutral'], temperature: 'neutral', formalityBias: 0 },
  { id: 'ecru', name: 'Ecru', oklch: [0.94, 0.025, 90], hex: '#f2ebd9', family: 'core-neutral', roles: ['neutral'], temperature: 'warm', formalityBias: 0 },
  { id: 'heather-grey', name: 'Heather Grey', oklch: [0.82, 0.005, 260], hex: '#c2c4c7', family: 'core-neutral', roles: ['neutral'], temperature: 'neutral', formalityBias: 0 },
  { id: 'mid-grey', name: 'Mid Grey', oklch: [0.64, 0.006, 260], hex: '#8a8c90', family: 'core-neutral', roles: ['neutral'], temperature: 'neutral', formalityBias: 0 },
  { id: 'charcoal', name: 'Charcoal', oklch: [0.36, 0.008, 260], hex: '#3b3d41', family: 'core-neutral', roles: ['neutral'], temperature: 'neutral', formalityBias: 1 },
  { id: 'navy', name: 'Navy', oklch: [0.29, 0.06, 262], hex: '#1a2b49', family: 'core-neutral', roles: ['neutral'], temperature: 'cool', formalityBias: 1 },
  { id: 'ink', name: 'Ink', oklch: [0.22, 0.035, 265], hex: '#131a2b', family: 'core-neutral', roles: ['neutral'], temperature: 'cool', formalityBias: 1 },
  { id: 'black', name: 'Black', oklch: [0.18, 0.004, 260], hex: '#111213', family: 'core-neutral', roles: ['neutral', 'leather'], temperature: 'neutral', formalityBias: 1 },

  // ---------- Warm / Earth Neutrals ----------
  { id: 'stone', name: 'Stone', oklch: [0.84, 0.03, 85], hex: '#d4c9b5', family: 'earth-neutral', roles: ['neutral', 'earth'], temperature: 'warm', formalityBias: 0 },
  { id: 'khaki', name: 'Khaki', oklch: [0.74, 0.05, 88], hex: '#b8aa87', family: 'earth-neutral', roles: ['neutral', 'earth'], temperature: 'warm', formalityBias: 0 },
  { id: 'camel', name: 'Camel', oklch: [0.66, 0.09, 70], hex: '#b68852', family: 'earth-neutral', roles: ['neutral', 'earth'], temperature: 'warm', formalityBias: 0 },
  { id: 'taupe', name: 'Taupe', oklch: [0.6, 0.025, 65], hex: '#8b7d71', family: 'earth-neutral', roles: ['neutral', 'earth'], temperature: 'warm', formalityBias: 0 },
  { id: 'cognac', name: 'Cognac', oklch: [0.55, 0.1, 55], hex: '#9e6033', family: 'earth-neutral', roles: ['earth', 'leather'], temperature: 'warm', formalityBias: 0 },
  { id: 'tobacco', name: 'Tobacco', oklch: [0.46, 0.07, 60], hex: '#754e2e', family: 'earth-neutral', roles: ['neutral', 'earth', 'leather'], temperature: 'warm', formalityBias: 0 },
  { id: 'espresso', name: 'Espresso', oklch: [0.3, 0.04, 50], hex: '#3e281b', family: 'earth-neutral', roles: ['neutral', 'earth', 'leather'], temperature: 'warm', formalityBias: 0 },
  { id: 'olive', name: 'Olive', oklch: [0.5, 0.07, 115], hex: '#626838', family: 'earth-neutral', roles: ['neutral', 'earth'], temperature: 'warm', formalityBias: 0 },

  // ---------- Denim / Muted Blues ----------
  { id: 'oxford-blue', name: 'Oxford Blue', oklch: [0.88, 0.03, 240], hex: '#c7dbea', family: 'denim-blue', roles: ['neutral'], temperature: 'cool', formalityBias: 0 },
  { id: 'chambray', name: 'Chambray', oklch: [0.8, 0.035, 240], hex: '#aac1d2', family: 'denim-blue', roles: ['neutral'], temperature: 'cool', formalityBias: -1 },
  { id: 'light-wash', name: 'Light Wash', oklch: [0.72, 0.06, 245], hex: '#85a9c8', family: 'denim-blue', roles: ['neutral', 'denim'], temperature: 'cool', formalityBias: -1 },
  { id: 'mid-wash', name: 'Mid Wash', oklch: [0.55, 0.08, 250], hex: '#4c759f', family: 'denim-blue', roles: ['neutral', 'denim'], temperature: 'cool', formalityBias: 0 },
  { id: 'slate', name: 'Slate', oklch: [0.52, 0.03, 245], hex: '#5b6b79', family: 'denim-blue', roles: ['neutral'], temperature: 'cool', formalityBias: 0 },
  { id: 'indigo-rinse', name: 'Indigo Rinse', oklch: [0.32, 0.07, 265], hex: '#213156', family: 'denim-blue', roles: ['neutral', 'denim'], temperature: 'cool', formalityBias: 1 },
  { id: 'washed-black', name: 'Washed Black', oklch: [0.3, 0.01, 260], hex: '#2b2e33', family: 'denim-blue', roles: ['neutral', 'denim'], temperature: 'neutral', formalityBias: 0 },

  // ---------- Statement / Accent ----------
  { id: 'burgundy', name: 'Burgundy', oklch: [0.36, 0.11, 15], hex: '#6b1d2a', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: 0 },
  { id: 'oxblood', name: 'Oxblood', oklch: [0.32, 0.08, 25], hex: '#551f1d', family: 'statement', roles: ['accent', 'leather'], temperature: 'warm', formalityBias: 0 },
  { id: 'rust', name: 'Rust', oklch: [0.52, 0.13, 45], hex: '#a44c1d', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: 0 },
  { id: 'terracotta', name: 'Terracotta', oklch: [0.58, 0.12, 40], hex: '#b55f40', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: 0 },
  { id: 'mustard', name: 'Mustard', oklch: [0.74, 0.12, 85], hex: '#cda448', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: -1 },
  { id: 'sage', name: 'Sage', oklch: [0.72, 0.045, 140], hex: '#96ac91', family: 'statement', roles: ['accent'], temperature: 'cool', formalityBias: -1 },
  { id: 'forest', name: 'Forest', oklch: [0.36, 0.06, 155], hex: '#20462f', family: 'statement', roles: ['accent'], temperature: 'cool', formalityBias: 0 },
  { id: 'petrol', name: 'Petrol', oklch: [0.42, 0.06, 215], hex: '#1e5561', family: 'statement', roles: ['accent'], temperature: 'cool', formalityBias: 0 },
  { id: 'dusty-pink', name: 'Dusty Pink', oklch: [0.86, 0.04, 15], hex: '#eac7c8', family: 'statement', roles: ['accent'], temperature: 'warm', formalityBias: -1 },
] as const satisfies readonly FabricColor[];

export type ColorId = (typeof COLORS)[number]['id'];

export const COLOR_BY_ID: ReadonlyMap<ColorId, FabricColor> = new Map(COLORS.map((c) => [c.id, c] as const));

/** Dark accents may sit on a large garment (R1 exception). */
export const DARK_ACCENTS: readonly ColorId[] = ['burgundy', 'forest', 'petrol', 'oxblood'];
