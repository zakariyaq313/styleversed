/**
 * What each event leans towards (D41): a lean per garment, and how many of the six outfits shown
 * first carry a tailored jacket. The tables are copied from docs/styling-rules.md, "Events", and
 * eventLeans.test.ts checks every cell against it. Heuristic: the research behind them is advice
 * more than measurement, so ranking tests hold their effect in place.
 */
/**
 * - `leads`, `in`, `neutral`, `out`: how well the garment suits the event.
 * - `never`: not suggested there; one the visitor owns is scored, not blocked.
 * - `outside`: the event's formality window already leaves it out.
 */
export type Lean = 'leads' | 'in' | 'neutral' | 'out' | 'never' | 'outside';

export const LEAN_EVENTS = [
  'office',
  'client',
  'interview',
  'creative',
  'wedding',
  'party',
  'dinner',
  'friends',
  'family',
  'weekend',
  'travel',
  'home',
] as const;
type LeanEvent = (typeof LEAN_EVENTS)[number];

const LEAN_BY_MARK: Readonly<Record<string, Lean>> = {
  '++': 'leads',
  '+': 'in',
  o: 'neutral',
  '-': 'out',
  x: 'never',
  xw: 'outside',
};

/** One column per event, in LEAN_EVENTS order. `none` is wearing no jacket. */
// prettier-ignore
const TABLE: Readonly<Record<string, string>> = {
  //                     off cli int cre wed par din fri fam wkd tra home
  none:                 '+   -   -   ++  x   o   ++  ++  +   ++  -   ++',
  suit:                 '-   ++  ++  x   ++  o   -   x   xw  xw  xw  xw',
  'sport-coat':         '+   ++  +   -   o   ++  o   -   -   -   -   xw',
  'unstructured-blazer':'+   ++  o   o   o   ++  ++  o   o   -   o   xw',
  'chore-jacket':       'o   xw  xw  ++  xw  -   o   +   +   +   +   -',
  'denim-jacket':       'xw  xw  xw  +   xw  xw  o   +   o   +   +   x',
  bomber:               'xw  xw  xw  o   xw  xw  o   +   o   +   ++  x',
  overcoat:             'o   o   o   o   o   o   o   o   o   o   o   xw',
  'crew-tee':           'xw  xw  xw  ++  xw  xw  -   ++  o   ++  ++  ++',
  sweatshirt:           'xw  xw  xw  o   xw  xw  -   o   -   ++  +   ++',
  polo:                 '+   xw  xw  +   xw  -   o   +   +   +   +   o',
  ocbd:                 '++  +   o   +   -   +   ++  +   ++  o   o   o',
  'dress-shirt':        '+   ++  ++  -   ++  o   o   -   -   x   -   xw',
  'crew-knit':          '++  +   -   ++  -   ++  ++  +   ++  o   +   o',
  sweatpants:           'xw  xw  xw  xw  xw  xw  xw  xw  -   o   o   ++',
  shorts:               'xw  xw  xw  -   xw  xw  -   o   o   +   -   +',
  jeans:                'o   xw  xw  ++  xw  -   +   ++  o   ++  +   o',
  chinos:               '++  +   o   ++  o   +   ++  +   ++  +   +   o',
  'linen-trousers':     'o   xw  xw  o   xw  -   o   o   o   o   -   -',
  'wool-trousers':      '++  ++  ++  -   o   ++  o   -   o   -   -   xw',
  oxford:               'o   ++  ++  x   ++  +   -   -   xw  xw  xw  xw',
  derby:                '+   ++  +   o   +   +   +   o   o   -   -   xw',
  'penny-loafer':       '+   +   o   o   +   ++  ++  o   +   o   +   xw',
  'chelsea-boot':       '+   o   -   +   -   ++  +   ++  +   o   +   xw',
  'suede-loafer':       '+   o   -   +   o   ++  ++  o   +   +   +   o',
  'suede-chelsea':      'o   o   -   +   -   o   +   ++  +   +   +   x',
  chukka:               '+   o   -   +   -   o   +   +   +   +   o   x',
  'leather-sneaker':    '+   xw  xw  ++  xw  -   o   ++  +   ++  ++  o',
  'canvas-sneaker':     'xw  xw  xw  ++  xw  xw  -   +   -   +   o   o',
  'running-sneaker':    'xw  xw  xw  -   xw  xw  x   x   -   +   +   o',
};

const LEANS: ReadonlyMap<string, readonly Lean[]> = new Map(
  Object.entries(TABLE).map(([id, row]) => [
    id,
    row.split(/\s+/).map((mark) => LEAN_BY_MARK[mark] ?? 'neutral'),
  ]),
);

/** The garment's lean at the event ('none' for no jacket); null without a particular event. */
export function leanAt(garmentId: string, eventId: string | undefined): Lean | null {
  const column = LEAN_EVENTS.indexOf(eventId as LeanEvent);
  return column < 0 ? null : (LEANS.get(garmentId)?.[column] ?? null);
}

/** Tailored jackets among the six outfits shown first: at least, at most. */
export const JACKETS_SHOWN: Readonly<Record<string, readonly [least: number, most: number]>> = {
  office: [2, 3],
  client: [4, 6],
  interview: [5, 6],
  creative: [0, 1],
  wedding: [5, 6],
  party: [4, 5],
  dinner: [2, 3],
  friends: [0, 1],
  family: [0, 1],
  weekend: [0, 1],
  travel: [0, 1],
  home: [0, 0],
};
