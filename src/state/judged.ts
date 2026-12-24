/**
 * What "How outfits are judged" shows: every rule the engine uses, in plain words, by group. How
 * widely a rule is agreed on and where it comes from are read from the engine, so the page can't
 * drift from what the engine does (judged.test.ts checks that no rule is missing).
 */
import { GATES } from '../engine/gates';
import type { School, StyleOptions } from '../engine/rules';
import { SCORE_TERMS } from '../engine/score';
import { SOURCES } from '../engine/sources';

interface Entry {
  /** The rules it stands for. Together only when they say one thing and share a tier. */
  rules: readonly string[];
  title: string;
  text: string;
}

interface Pairing {
  /** Its id in CANON. */
  pair: string;
  title: string;
  text: string;
  /** Its basis in docs/styling-rules.md, "Canon". */
  sources: readonly string[];
  /** Omitted: consensus. */
  tier?: School;
}

const GG = 'Gentleman’s Gazette';

export const PAIRINGS: readonly Pairing[] = [
  {
    pair: 'navy-jacket-with-grey-trousers',
    title: 'Navy jacket, grey trousers',
    text: 'The classic outfit of separate pieces, in any grey.',
    sources: ['Permanent Style'],
  },
  {
    pair: 'white-shirt-with-navy-or-grey-tailoring',
    title: 'White or light blue shirt, navy or grey tailoring',
    text: 'The shirts and the tailoring a wardrobe is built on.',
    sources: ['Put This On', GG],
  },
  {
    pair: 'navy-with-black-or-dark-brown-shoes',
    title: 'Navy, dark brown shoes',
    text: 'Black too at business formal, and always in the English school.',
    sources: ['Permanent Style', 'Derek Guy'],
  },
  {
    pair: 'grey-with-brown-shoes',
    title: 'Light or mid grey, brown shoes',
    text: 'Mid or dark brown rather than tan.',
    sources: ['Permanent Style'],
  },
  {
    pair: 'charcoal-with-black-shoes',
    title: 'Charcoal, black shoes',
    text: 'A suit or trousers, with black dress shoes.',
    sources: ['Permanent Style'],
  },
  {
    pair: 'light-trousers-with-mid-brown-shoes',
    title: 'Khaki, stone or sand trousers, lighter brown shoes',
    text: 'Tan, saddle or tobacco.',
    sources: ['Ape to Gentleman'],
  },
  {
    pair: 'dark-jeans-with-loafers-or-white-sneakers',
    title: 'Dark jeans, dark loafers or white sneakers',
    text: 'Dark brown or oxblood loafers, or white leather sneakers.',
    sources: ['Ape to Gentleman'],
  },
  {
    pair: 'business-formal-template',
    title: 'The business formal uniform',
    text: 'A navy or grey suit, a white or light blue shirt, black or dark brown leather shoes.',
    sources: [GG, 'Derek Guy'],
  },
  {
    pair: 'high-low',
    title: 'Soft blazer, jeans or chinos, leather sneakers',
    text: 'One tailored piece lifts a casual outfit.',
    sources: [],
    // Its section, R14, is our own.
    tier: 'heuristic',
  },
];

/** Whole outfits, not pairs: the two that are stamped "Effortless." (D85). */
export const CASUAL: readonly (Omit<Pairing, 'pair'> & { outfit: string })[] = [
  {
    outfit: 'white-tee-with-blue-jeans',
    title: 'White T-shirt, blue jeans',
    text: 'The casual classic. Ecru and cream count as white here, which is our own call.',
    sources: [GG],
    tier: 'heuristic',
  },
  {
    outfit: 'casual-shirt-with-chinos-and-loafers',
    title: 'Casual shirt, light chinos, brown loafers',
    text: 'A white or light blue shirt, with chinos in khaki, stone or sand.',
    sources: ['Art of Manliness', 'Real Men Real Style', 'Opumo'],
  },
];

export const RULE_GROUPS: readonly { id: string; label: string; entries: readonly Entry[] }[] = [
  {
    id: 'colours',
    label: 'Colours',
    entries: [
      {
        rules: ['restraint'],
        title: 'No statement colour',
        text: 'Neutrals and soft colours can carry a whole outfit.',
      },
      {
        rules: ['N10-intensity'],
        title: 'Colours of a similar strength',
        text: 'They sit well together. When they differ a lot, one shouts over the rest.',
      },
      {
        rules: ['two-accents', 'three-accents', 'too-few-neutrals'],
        title: 'Neutrals carry the outfit',
        text: 'One piece of colour is plenty. Two or three compete with each other.',
      },
      {
        rules: ['R1-accent-on-largest'],
        title: 'A statement colour on a big piece',
        text: 'It works better on a smaller piece than on the jacket or trousers.',
      },
      {
        rules: ['R6a-complementary'],
        title: 'Opposite colours',
        text: 'Two colours of opposite hues fight for attention.',
      },
      {
        rules: ['R2-soft-blur'],
        title: 'Top and bottom almost the same',
        text: 'When they’re that close, they blur into one.',
      },
      {
        rules: ['double-denim-gap'],
        title: 'Denim with denim',
        text: 'It works with a clear gap between light and dark.',
      },
      {
        rules: ['R3-temperature'],
        title: 'Warm with cool',
        text: 'Counts only while “Match warm and cool tones” is on.',
      },
      {
        rules: ['pick-only-colour'],
        title: 'Colours the guides advise against',
        text: 'Wear one if you own it. We never suggest one.',
      },
      {
        rules: ['rare-colour'],
        title: 'Less common colours',
        text: 'A garment’s usual colours come first.',
      },
    ],
  },
  {
    id: 'shoes',
    label: 'Shoes',
    entries: [
      {
        rules: ['brown-with-black-tailoring'],
        title: 'Brown shoes with black tailoring',
        text: 'A black suit or black tailored trousers take black shoes.',
      },
      {
        rules: ['light-shoe-dark-tailoring'],
        title: 'Light shoes with dark tailoring',
        text: 'Dark tailoring takes darker shoes.',
      },
      {
        rules: ['R8-lighter-shoe'],
        title: 'Shoes lighter than the trousers',
        text: 'Shoes usually sit darker.',
      },
      {
        rules: ['R7-light-brown-at-business'],
        title: 'Light brown shoes for business dress',
        text: 'The least formal shoe colour, a step down for business dress.',
      },
      {
        rules: ['R10-black-with-country'],
        title: 'Black shoes with earthy colours',
        text: 'Black leather reads business, olive or khaki reads country; brown sits easier.',
      },
      {
        rules: ['D10-black-shoes-at-smart-casual'],
        title: 'Black shoes at smart casual',
        text: 'Some guides find black too formal for smart casual.',
      },
      {
        rules: ['R9-oxblood-with-black'],
        title: 'Oxblood with black',
        text: 'Can look severe.',
      },
      {
        rules: ['R11-oxblood-with-light-grey'],
        title: 'Oxblood with light grey',
        text: 'Divides opinion.',
      },
      {
        rules: ['R11-oxblood-with-navy'],
        title: 'Oxblood with navy',
        text: 'A go-to pairing for some.',
      },
      {
        rules: ['N7-continental-navy-black'],
        title: 'Black shoes with navy, Continental',
        text: 'The Continental school reaches for dark brown with navy first.',
      },
      {
        rules: ['N7-english-brown'],
        title: 'Brown shoes, English',
        text: 'The English school wears black with charcoal and navy.',
      },
    ],
  },
  {
    id: 'layers',
    label: 'Jacket and layers',
    entries: [
      {
        rules: ['N3-odd-jacket-matches-trousers'],
        title: 'A jacket that almost matches the trousers',
        text: 'It looks like half a suit.',
      },
      {
        rules: ['N5-grey-odd-trouser'],
        title: 'Grey trousers with a separate jacket',
        text: 'They go with almost any. Cream and khaki come next.',
      },
      {
        rules: ['N1-shirt-lighter-than-jacket'],
        title: 'A shirt lighter than the jacket',
        text: 'In tailoring, the shirt should be well lighter.',
      },
      {
        rules: ['R12-layer-separation'],
        title: 'A layer too close to the top',
        text: 'The two should read as separate layers.',
      },
      {
        rules: ['N4-dark-over-light'],
        title: 'A darker jacket over lighter trousers',
        text: 'The easier balance.',
      },
      {
        rules: ['D10-polo-under-blazer'],
        title: 'A polo shirt under a tailored jacket',
        text: 'Divides opinion.',
      },
      {
        rules: ['D10-structured-coat-with-sneakers'],
        title: 'Sneakers with a structured jacket',
        text: 'Some guides keep sneakers to soft jackets.',
      },
      {
        rules: ['R13-accent-layer'],
        title: 'A jacket in a statement colour',
        text: 'It wants a neutral top and bottom.',
      },
    ],
  },
  {
    id: 'dressed-up',
    label: 'How dressed up',
    entries: [
      {
        rules: ['veto:tailoring-with-athletic'],
        title: 'Tailored jackets with sportswear',
        text: 'They pull in opposite directions.',
      },
      {
        rules: ['veto:suit-with-canvas-sneaker'],
        title: 'Canvas sneakers with a suit',
        text: 'Too casual for a full suit.',
      },
      {
        rules: ['veto:suit-with-leather-sneaker'],
        title: 'Leather sneakers with a suit',
        text: 'Some guides rule them out, others style white ones with a suit. We leave them out.',
      },
      {
        rules: ['veto:oxford-with-jeans'],
        title: 'Closed formal lace-ups with jeans',
        text: 'The most formal shoe. Jeans take open lace-ups, loafers or boots.',
      },
      {
        rules: ['veto:derby-with-shorts'],
        title: 'Open formal lace-ups with shorts',
        text: 'Too formal. Loafers are the dressier choice that works.',
      },
      {
        rules: ['veto:shorts-with-tailored-jacket'],
        title: 'Shorts with a blazer',
        text: 'Where a jacket is expected, so are trousers.',
      },
      {
        rules: ['outside-event', 'occasion'],
        title: 'Pieces that suit the event',
        text: 'Nothing far too casual or too dressy for where you’re going.',
      },
      {
        rules: ['formality-gap'],
        title: 'Pieces that suit each other',
        text: 'None much more dressed up than the rest.',
      },
      {
        rules: ['suit-at-business-casual'],
        title: 'A full suit at business casual',
        text: 'More than it needs. A separate jacket and trousers fit better.',
      },
      {
        rules: ['veto:oxford-with-shorts', 'veto:dress-shoe-with-lounge'],
        title: 'Formal shoes with shorts or joggers',
        text: 'Closed lace-ups are too formal for shorts, any dress shoe too formal for joggers.',
      },
      {
        rules: ['veto:overcoat-over-athleisure', 'veto:three-way-spread'],
        title: 'Styles that don’t mix',
        text: 'An overcoat over gym clothes, or wool trousers with a chore jacket and sneakers.',
      },
    ],
  },
  {
    id: 'event',
    label: 'Event and weather',
    entries: [
      {
        rules: ['event-white-jacket'],
        title: 'White jackets at a wedding',
        text: 'Guests leave white, cream and ecru jackets to the couple.',
      },
      {
        rules: ['weather-soles'],
        title: 'Leather soles in the rain',
        text: 'They do poorly. Rubber ones cope better.',
      },
      {
        rules: ['weather-suede'],
        title: 'Suede in the rain',
        text: 'Some makers treat it to shed water, others warn that stains can stay.',
      },
      {
        rules: [
          'event-lean',
          'event-colour',
          'event-accent',
          'event-no-jacket',
          'event-out-of-place',
        ],
        title: 'What people wear to the event',
        text: 'Each one leans towards some clothes and colours, and away from others.',
      },
      {
        rules: ['weather-suits', 'weather-garment', 'weather-out-of-season', 'weather-no-jacket'],
        title: 'Clothes for the weather',
        text: 'Light ones when it’s hot, warm ones when it’s cold.',
      },
      {
        rules: ['weather-colour'],
        title: 'Colours for the season',
        text: 'Some belong to warm weather, some to cold.',
      },
      {
        rules: ['look', 'look-no-jacket', 'colour-approach'],
        title: 'The look and colours you ask for',
        text: 'They choose between outfits that already work.',
      },
    ],
  },
];

export interface JudgedEntry {
  title: string;
  text: string;
  tier: School;
  /** Empty when no published source is named. */
  sources: string;
}

const TIER_OF = new Map([...GATES, ...SCORE_TERMS].map((rule) => [rule.id, rule.school]));

const shown = ({ rules, title, text }: Entry): JudgedEntry => ({
  title,
  text,
  tier: TIER_OF.get(rules[0] ?? '') ?? 'heuristic',
  sources: [...new Set(rules.flatMap((id) => SOURCES[id] ?? []))].join(', ').replaceAll("'", '’'),
});

/** The groups, in the order of the page. */
export const JUDGED: readonly { id: string; label: string; entries: readonly JudgedEntry[] }[] = [
  {
    id: 'pairings',
    label: 'Classic pairings',
    entries: [...PAIRINGS, ...CASUAL].map(({ title, text, sources, tier = 'consensus' }) => ({
      title,
      text,
      tier,
      sources: sources.join(', '),
    })),
  },
  ...RULE_GROUPS.map(({ id, label, entries }) => ({ id, label, entries: entries.map(shown) })),
];

const TIER_WORDS: readonly { tier: School; label: string; means: string }[] = [
  { tier: 'consensus', label: 'Consensus', means: 'Most guides agree.' },
  { tier: 'one-school', label: 'One school', means: 'Some guides, not all.' },
  { tier: 'heuristic', label: 'Heuristic', means: 'Our own reading of the guides.' },
];

export const TIER_LABEL = Object.fromEntries(
  TIER_WORDS.map(({ tier, label }) => [tier, label]),
) as Record<School, string>;

/** What each tier means, and how many entries it has. */
export const TIERS = TIER_WORDS.map((words) => ({
  ...words,
  count: JUDGED.flatMap((group) => group.entries).filter((e) => e.tier === words.tier).length,
}));

export const SCHOOLS: readonly { value: StyleOptions['shoeSchool']; label: string }[] = [
  { value: 'continental', label: 'Continental' },
  { value: 'english', label: 'English' },
];

export const SCHOOL_HINT: Record<StyleOptions['shoeSchool'], string> = {
  continental: 'Black or dark brown shoes with charcoal and navy at business formal.',
  english: 'Black shoes first with charcoal and navy at business formal.',
};
