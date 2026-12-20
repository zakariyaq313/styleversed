/**
 * The sources behind each gate and penalty, for the check verdict (CLAUDE.md §7.10): one line per
 * check naming its evidence tier and its sources. The names are copied from the rule's own section
 * of docs/styling-rules.md, and sources.test.ts checks every name appears there, so nothing is
 * attributed to a source that the rules file doesn't cite.
 */
import { GATES } from './gates';
import type { School } from './rules';
import { SCORE_TERMS } from './score';

const GG = "Gentleman's Gazette";
const R1 = ['Real Men Real Style', 'Derek Guy', 'Permanent Style', 'MR PORTER'];
const R6 = ['Westwood Hart', 'Real Men Real Style'];

/** Per rule id, the sources its section cites (empty: our own heuristic, no named source). */
export const SOURCES: Readonly<Record<string, readonly string[]>> = {
  // Gates
  'veto:tailoring-with-athletic': [GG],
  'veto:dress-shoe-with-lounge': [],
  'veto:suit-with-canvas-sneaker': [GG, 'The Rake'],
  'veto:suit-with-leather-sneaker': [GG],
  'veto:oxford-with-jeans': [],
  'veto:oxford-with-shorts': [],
  'veto:derby-with-shorts': ['Real Men Real Style'],
  'veto:shorts-with-tailored-jacket': ['Art of Manliness', 'Dappered'],
  'veto:overcoat-over-athleisure': [],
  'veto:three-way-spread': [],
  'two-accents': [...R1, ...R6.filter((n) => !R1.includes(n))],
  'three-accents': R6,
  'too-few-neutrals': R1,
  'double-denim-gap': ['Sartorial Lab', 'FashionBeans', 'Permanent Style', 'Ape to Gentleman'],
  'formality-gap': [],
  'outside-event': [],
  'brown-with-black-tailoring': [GG, 'Ape to Gentleman'],
  'light-shoe-dark-tailoring': ['Permanent Style', 'MR PORTER', 'Derek Guy', 'Flusser'],
  // Score terms
  'event-lean': [],
  'event-no-jacket': [],
  'event-out-of-place': [],
  'event-colour': [],
  'event-accent': [],
  look: [],
  'colour-approach': [],
  'look-no-jacket': [],
  'weather-suits': [],
  'weather-colour': [GG, 'Ape to Gentleman'],
  'weather-garment': [GG, 'Moss', 'Harry Rosen'],
  'weather-suede': ['Crockett & Jones', 'Permanent Style', 'Clarks'],
  'weather-soles': ['Put This On', 'Shoegazing'],
  'weather-out-of-season': [GG, 'Moss'],
  'weather-no-jacket': [],
  'event-white-jacket': [GG, 'Suitsupply'],
  'rare-colour': [],
  'pick-only-colour': [],
  restraint: R1,
  'N10-intensity': ['Derek Guy', GG],
  occasion: [],
  'R1-accent-on-largest': R1,
  'R2-soft-blur': ['Effortless Gent', 'Flusser', 'Permanent Style'],
  'R3-temperature': ['The VOU'],
  'R6a-complementary': R6,
  'R8-lighter-shoe': ['Permanent Style', GG, 'Ape to Gentleman'],
  'R9-oxblood-with-black': ['Ape to Gentleman'],
  'R10-black-with-country': ['Ape to Gentleman', GG, 'Flusser'],
  'R11-oxblood-with-light-grey': ['Ape to Gentleman'],
  'R11-oxblood-with-navy': ['Ape to Gentleman', GG],
  'R7-light-brown-at-business': [
    'Bespoke Unit',
    'Art of Manliness',
    'Put This On',
    GG,
    'Derek Guy',
    'Flusser',
  ],
  'R12-layer-separation': ['Permanent Style', GG],
  'R13-accent-layer': ['Permanent Style'],
  'N1-shirt-lighter-than-jacket': [GG, 'Derek Guy'],
  'N3-odd-jacket-matches-trousers': ['Permanent Style', GG, 'Bond Suits', 'Flusser'],
  'N4-dark-over-light': ['Derek Guy'],
  'N5-grey-odd-trouser': ['Permanent Style', 'Flusser'],
  'N7-english-brown': ['Permanent Style'],
  'N7-continental-navy-black': ['Permanent Style', GG],
  'D10-structured-coat-with-sneakers': [GG],
  'D10-polo-under-blazer': [GG],
  'D10-black-shoes-at-smart-casual': [GG],
  'suit-at-business-casual': [],
};

/** Rules about how dressed-up the pieces are: the design names their source in its own words. */
const FORMALITY = new Set([
  'formality-gap',
  'outside-event',
  'occasion',
  'suit-at-business-casual',
]);

const REF_BY_ID = new Map([...GATES, ...SCORE_TERMS].map((r) => [r.id, r.ref]));

/** The styling-rules.md headings a rule's sources come from ("R6 ·", "Contested pairings"). */
export function sectionsFor(ruleId: string): string[] {
  return (REF_BY_ID.get(ruleId) ?? '').split(', ').map((ref) => {
    const rule = /^([RN]\d+)/.exec(ref);
    return rule ? `${rule[1] ?? ''} ·` : ref;
  });
}

const TIER: Record<School, string> = {
  consensus: 'Consensus',
  'one-school': 'One school',
  heuristic: 'A StyleVersed heuristic',
};

/** One line on the evidence behind a rule: its tier, then its sources. */
export function sourceLine(ruleId: string, school: School): string {
  if (FORMALITY.has(ruleId)) {
    return 'From StyleVersed’s formality ranges, a heuristic rather than a published rule.';
  }
  const names = (SOURCES[ruleId] ?? []).map((n) => n.replace("'", '’')).join(', ');
  if (school === 'heuristic') {
    return names
      ? `${TIER.heuristic}, after ${names}.`
      : `${TIER.heuristic} rather than a published rule.`;
  }
  return names ? `${TIER[school]}: ${names}.` : `${TIER[school]}.`;
}
