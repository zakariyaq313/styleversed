/**
 * What each kind of weather calls for (D42, D46, D61). The tables are copied from
 * docs/styling-rules.md, "Weather", and weather.test.ts compares them. Mostly heuristic: the
 * sources agree on linen, wool, layering and leather soles, and say little about the rest.
 */
import type { ColorId } from './colors';

/** Today's weather, as the visitor puts it; 'any' is the default and changes nothing. */
export type Weather = 'any' | 'hot' | 'mild' | 'cold' | 'rainy';

/**
 * - `suits`: made for it; `fine`: no better or worse.
 * - `soft`, `strong`: leans out, a little or a lot.
 * - `never`: not suggested; one the visitor owns is scored, not blocked.
 */
export type WeatherLean = 'suits' | 'fine' | 'soft' | 'strong' | 'never';

const LEAN_BY_MARK: Readonly<Record<string, WeatherLean>> = {
  '+': 'suits',
  o: 'fine',
  '-': 'soft',
  '--': 'strong',
  x: 'never',
};

const COLUMNS: readonly Weather[] = ['hot', 'mild', 'cold', 'rainy'];

/** One column per kind of weather, in COLUMNS order. `none` is wearing no jacket. */
// prettier-ignore
const TABLE: Readonly<Record<string, string>> = {
  //                      hot mild cold rainy
  none:                  '+   o    -    -',
  suit:                  '-   o    o    o',
  'sport-coat':          '-   o    o    o',
  'unstructured-blazer': 'o   o    -    -',
  'chore-jacket':        '-   o    -    -',
  'denim-jacket':        '--  o    -    -',
  bomber:                '--  o    -    o',
  overcoat:              'x   -    +    o',
  'crew-tee':            'o   o    -    o',
  sweatshirt:            '-   o    +    o',
  polo:                  '+   o    -    o',
  ocbd:                  'o   o    o    o',
  'dress-shirt':         'o   o    o    o',
  'crew-knit':           '--  o    +    o',
  sweatpants:            '-   o    o    -',
  shorts:                '+   -    x    -',
  jeans:                 '-   o    o    -',
  chinos:                'o   o    o    o',
  'linen-trousers':      '+   o    x    -',
  'wool-trousers':       '-   o    o    o',
  oxford:                'o   o    o    -',
  derby:                 'o   o    o    -',
  'penny-loafer':        'o   o    -    -',
  'chelsea-boot':        '-   o    +    o',
  'suede-loafer':        '+   o    -    -',
  'suede-chelsea':       '-   o    o    -',
  chukka:                '-   o    o    -',
  'leather-sneaker':     'o   o    -    o',
  'canvas-sneaker':      '+   o    -    -',
  'running-sneaker':     'o   o    -    -',
};

const LEANS: ReadonlyMap<string, readonly WeatherLean[]> = new Map(
  Object.entries(TABLE).map(([id, row]) => [
    id,
    row.split(/\s+/).map((mark) => LEAN_BY_MARK[mark] ?? 'fine'),
  ]),
);

/** The garment's lean in the weather ('none' for no jacket); null in any weather. */
export function weatherLeanAt(garmentId: string, weather: Weather): WeatherLean | null {
  const column = COLUMNS.indexOf(weather);
  return column < 0 ? null : (LEANS.get(garmentId)?.[column] ?? null);
}

/** The two kinds of weather that stand in for a season, for colours. */
export type Season = 'hot' | 'cold';

export interface SeasonRow {
  season: Season;
  strength: 'strong' | 'moderate';
  colours: readonly ColorId[];
}

// prettier-ignore
export const SEASON_ROWS: readonly SeasonRow[] = [
  { season: 'hot', strength: 'strong', colours: ['pale-pink', 'lavender', 'salmon', 'sage'] },
  { season: 'hot', strength: 'moderate', colours: ['sky-blue', 'cornflower', 'coral'] },
  { season: 'cold', strength: 'strong', colours: ['burgundy', 'oxblood', 'rust', 'forest', 'moss'] },
  { season: 'cold', strength: 'moderate', colours: ['olive', 'brick', 'terracotta', 'mustard', 'ochre', 'chocolate', 'espresso', 'tobacco', 'snuff', 'saddle'] },
];

export const seasonOfColour = (color: string): SeasonRow | null =>
  SEASON_ROWS.find((r) => r.colours.some((c) => c === color)) ?? null;
