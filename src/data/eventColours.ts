/**
 * The colours each event leans towards (D41, D59), by kind of piece, and how welcome an accent is.
 * The rows are copied from docs/styling-rules.md, "Events", and eventColours.test.ts compares them
 * row for row. Heuristic, as the garment leans are (eventLeans.ts), except that guests leave white
 * jackets to the couple: every source agrees on that.
 */
import type { ColorId } from './colors';
import type { Lean } from './eventLeans';
import type { Season } from './weather';
import { coveredSlots, type GarmentDef } from './garments';

/** When a wedding is. Left out when the visitor isn't sure: then neither palette applies. */
export type WeddingTime = 'day' | 'evening';

const KINDS = {
  clothing: (g) => g.slot !== 'footwear',
  /** Every jacket and coat. */
  layers: (g) => g.slot === 'layer',
  /** The tailored ones, suits included. */
  jackets: (g) => g.tags.includes('tailored-jacket'),
  suits: (g) => g.slot === 'layer' && coveredSlots(g).includes('bottom'),
  tops: (g) => g.slot === 'top',
  sweaters: (g) => g.id === 'crew-knit',
  'formal shirts': (g) => g.tags.includes('formal-shirt'),
  bottoms: (g) => g.slot === 'bottom',
  shoes: (g) => g.slot === 'footwear',
} satisfies Record<string, (g: GarmentDef) => boolean>;

export type ColourLean = Exclude<Lean, 'outside'>;

export interface ColourRow {
  event: string;
  time?: WeddingTime;
  /** Only in this weather (D61). */
  weather?: Season;
  lean: Exclude<ColourLean, 'neutral'>;
  pieces: keyof typeof KINDS;
  colours: readonly ColorId[];
}

// prettier-ignore
export const COLOUR_ROWS: readonly ColourRow[] = [
  { event: 'office', lean: 'in', pieces: 'clothing', colours: ['navy', 'charcoal', 'mid-grey', 'light-grey', 'optic-white', 'light-blue', 'chambray', 'ecru', 'cream', 'stone', 'khaki', 'olive', 'tobacco', 'chocolate', 'camel'] },
  { event: 'office', lean: 'in', pieces: 'sweaters', colours: ['burgundy', 'forest'] },
  { event: 'office', lean: 'out', pieces: 'layers', colours: ['red', 'coral'] },
  { event: 'office', lean: 'out', pieces: 'bottoms', colours: ['red', 'coral'] },
  { event: 'office', lean: 'out', pieces: 'suits', colours: ['stone', 'sand'] },
  { event: 'client', lean: 'in', pieces: 'clothing', colours: ['navy', 'charcoal', 'mid-grey', 'optic-white', 'light-blue', 'chocolate', 'tobacco', 'olive', 'forest', 'burgundy', 'camel'] },
  { event: 'interview', lean: 'in', pieces: 'clothing', colours: ['navy', 'charcoal', 'mid-grey', 'light-grey', 'optic-white', 'light-blue', 'sky-blue'] },
  { event: 'interview', lean: 'in', pieces: 'shoes', colours: ['black', 'espresso', 'chocolate'] },
  { event: 'interview', lean: 'out', pieces: 'clothing', colours: ['red', 'coral', 'salmon', 'mustard', 'lavender', 'teal', 'cornflower', 'pale-pink'] },
  { event: 'interview', lean: 'out', pieces: 'suits', colours: ['stone', 'sand'] },
  { event: 'creative', lean: 'in', pieces: 'clothing', colours: ['navy', 'olive', 'khaki', 'stone', 'ecru', 'light-wash', 'mid-wash', 'dark-wash', 'indigo-rinse', 'washed-black', 'light-grey', 'mid-grey', 'charcoal', 'chocolate', 'tobacco', 'rust', 'terracotta'] },
  { event: 'creative', lean: 'in', pieces: 'tops', colours: ['optic-white', 'black', 'mustard'] },
  { event: 'wedding', lean: 'never', pieces: 'jackets', colours: ['optic-white', 'cream', 'ecru'] },
  { event: 'wedding', lean: 'out', pieces: 'bottoms', colours: ['red', 'coral', 'salmon'] },
  { event: 'wedding', time: 'day', lean: 'leads', pieces: 'jackets', colours: ['light-grey', 'mid-blue', 'cornflower', 'stone', 'sand', 'tan', 'khaki'] },
  { event: 'wedding', time: 'day', lean: 'in', pieces: 'bottoms', colours: ['light-grey', 'mid-blue', 'cornflower', 'stone', 'sand', 'tan', 'khaki'] },
  { event: 'wedding', time: 'day', lean: 'in', pieces: 'tops', colours: ['optic-white', 'light-blue', 'sky-blue', 'pale-pink', 'lavender'] },
  { event: 'wedding', time: 'day', lean: 'in', pieces: 'shoes', colours: ['tan', 'saddle', 'snuff', 'tobacco', 'chocolate', 'espresso'] },
  { event: 'wedding', time: 'evening', lean: 'leads', pieces: 'jackets', colours: ['navy', 'charcoal', 'slate', 'chocolate'] },
  { event: 'wedding', time: 'evening', lean: 'in', pieces: 'bottoms', colours: ['navy', 'charcoal', 'slate', 'chocolate'] },
  { event: 'wedding', time: 'evening', lean: 'in', pieces: 'tops', colours: ['burgundy', 'forest'] },
  { event: 'wedding', time: 'evening', lean: 'in', pieces: 'shoes', colours: ['black'] },
  { event: 'party', lean: 'in', pieces: 'clothing', colours: ['navy', 'charcoal', 'black', 'chocolate', 'burgundy', 'oxblood', 'forest', 'aubergine', 'petrol', 'teal'] },
  { event: 'party', lean: 'in', pieces: 'shoes', colours: ['oxblood'] },
  { event: 'party', lean: 'out', pieces: 'formal shirts', colours: ['optic-white', 'light-blue'] },
  { event: 'dinner', lean: 'in', pieces: 'clothing', colours: ['navy', 'charcoal', 'chocolate', 'burgundy', 'forest'] },
  { event: 'dinner', lean: 'in', pieces: 'sweaters', colours: ['camel', 'cream'] },
  { event: 'dinner', lean: 'in', pieces: 'shoes', colours: ['oxblood'] },
  { event: 'friends', lean: 'in', pieces: 'clothing', colours: ['black', 'washed-black', 'charcoal', 'navy', 'dark-wash', 'indigo-rinse', 'mid-grey', 'olive', 'rust', 'ecru'] },
  { event: 'family', weather: 'cold', lean: 'in', pieces: 'clothing', colours: ['navy', 'charcoal', 'mid-grey', 'chocolate', 'tobacco', 'saddle', 'camel', 'olive', 'forest', 'burgundy', 'oxblood', 'rust', 'terracotta', 'mustard', 'ochre'] },
  { event: 'family', weather: 'hot', lean: 'in', pieces: 'clothing', colours: ['light-blue', 'sky-blue', 'cream', 'ecru', 'stone', 'sand', 'khaki', 'sage', 'pale-pink', 'chambray'] },
  { event: 'weekend', lean: 'in', pieces: 'clothing', colours: ['optic-white', 'light-grey', 'mid-grey', 'black', 'navy', 'cream', 'ecru', 'stone', 'sand', 'khaki', 'olive', 'sage', 'mid-blue', 'light-wash', 'mid-wash', 'dark-wash', 'indigo-rinse', 'washed-black', 'sky-blue', 'dusty-pink'] },
  { event: 'weekend', lean: 'in', pieces: 'tops', colours: ['red', 'coral'] },
  { event: 'travel', lean: 'in', pieces: 'layers', colours: ['navy', 'charcoal', 'black', 'dark-wash', 'indigo-rinse', 'washed-black', 'olive', 'forest', 'chocolate', 'espresso'] },
  { event: 'travel', lean: 'in', pieces: 'bottoms', colours: ['navy', 'charcoal', 'black', 'dark-wash', 'indigo-rinse', 'washed-black', 'olive', 'forest', 'chocolate', 'espresso'] },
  { event: 'travel', lean: 'in', pieces: 'tops', colours: ['mid-grey', 'optic-white', 'cream'] },
  { event: 'travel', lean: 'in', pieces: 'sweaters', colours: ['burgundy', 'light-grey', 'charcoal', 'olive', 'forest'] },
  { event: 'travel', lean: 'out', pieces: 'bottoms', colours: ['stone', 'cream', 'sand', 'ecru', 'light-wash', 'sage', 'dusty-pink', 'salmon', 'coral', 'red'] },
  { event: 'home', lean: 'in', pieces: 'clothing', colours: ['light-grey', 'mid-grey', 'charcoal', 'navy', 'black', 'cream', 'ecru', 'olive', 'sage', 'stone', 'sand'] },
];

/**
 * How welcome the outfit's one accent colour is: `unwelcome`; `only a dark one` (burgundy, forest);
 * `welcome`, no better or worse than elsewhere; `encouraged`, so it costs nothing next to none; or
 * it `leads`, a dark one most of all.
 */
export type Accents = 'unwelcome' | 'only a dark one' | 'welcome' | 'encouraged' | 'leads';

export const ACCENTS: Readonly<Record<string, Accents>> = {
  office: 'welcome',
  client: 'only a dark one',
  interview: 'unwelcome',
  creative: 'encouraged',
  wedding: 'welcome',
  party: 'leads',
  dinner: 'welcome',
  friends: 'encouraged',
  family: 'welcome',
  weekend: 'welcome',
  travel: 'only a dark one',
  home: 'welcome',
};
export const accentsAt = (event: string | undefined): Accents => ACCENTS[event ?? ''] ?? 'welcome';

/** Where rows meet on one piece, the first of these wins. */
const STRICTEST: readonly ColourRow['lean'][] = ['never', 'out', 'leads', 'in'];

/** How the colour stands on this garment at the event; neutral where no row speaks of it. */
export function colourLeanAt(
  garment: GarmentDef,
  color: string,
  event: string | undefined,
  time?: WeddingTime,
  season?: Season | null,
): ColourLean {
  const leans = COLOUR_ROWS.filter(
    (r) =>
      r.event === event &&
      (!r.time || r.time === time) &&
      (!r.weather || r.weather === season) &&
      KINDS[r.pieces](garment) &&
      r.colours.includes(color as ColorId),
  ).map((r) => r.lean);
  return STRICTEST.find((lean) => leans.includes(lean)) ?? 'neutral';
}

/** Does the event lean towards some colours for any jacket or coat, whatever the time? */
export const coloursLayers = (event: string | undefined, season?: Season | null): boolean =>
  COLOUR_ROWS.some(
    (r) =>
      r.event === event &&
      (!r.weather || r.weather === season) &&
      r.lean === 'in' &&
      (r.pieces === 'clothing' || r.pieces === 'layers'),
  );
