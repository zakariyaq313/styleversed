/**
 * The stamp by the figure's shoulder (D85). It is about the whole outfit, and it is rare: a classic
 * pairing adds to the score wherever it is found, but one pair of pieces doesn't make a classic
 * outfit. The stamp changes no score and no rank. Pure; no React.
 */
import type { StampId } from '../data/wording';
import { eventWelcomes } from './events';
import { clothing } from './metrics';
import type { Piece, ResolvedOutfit } from './resolve';
import { hasTag, type EvalContext } from './rules';
import { CANON, type Scored } from './score';

const is = (p: Piece, garment: string, colours: readonly string[]): boolean =>
  p.garment.id === garment && colours.includes(p.color.id);

export interface CasualClassic {
  id: string;
  test(o: ResolvedOutfit): boolean;
}

/** The casual outfits the guides call classics (docs/styling-rules.md, "The stamp"). */
export const CASUAL_CLASSICS: readonly CasualClassic[] = [
  {
    id: 'white-tee-with-blue-jeans',
    test: (o) =>
      is(o.top, 'crew-tee', ['optic-white', 'ecru', 'cream']) &&
      is(o.bottom, 'jeans', ['indigo-rinse', 'dark-wash', 'mid-wash', 'light-wash']),
  },
  {
    id: 'casual-shirt-with-chinos-and-loafers',
    test: (o) =>
      is(o.top, 'ocbd', ['optic-white', 'light-blue']) &&
      is(o.bottom, 'chinos', ['khaki', 'stone', 'sand']) &&
      hasTag(o.footwear, 'slip-on') &&
      ['tan', 'saddle', 'tobacco', 'chocolate', 'espresso'].includes(o.footwear.color.id),
  },
];

/**
 * The outfit's stamp, if it earns one: Classic when every piece of clothing is in a classic pairing
 * the outfit holds, Effortless when it is one of the casual classics, with nothing over it, at an
 * event that welcomes its clothes.
 */
export function stampOf({ outfit: o, canon }: Scored, ctx: EvalContext): StampId | null {
  const paired = new Set(
    CANON.filter((pair) => canon.includes(pair.id))
      .flatMap((pair) => pair.pieces(o, ctx))
      .map((p) => p.garment),
  );
  if (clothing(o).every((p) => paired.has(p.garment))) return 'classic';
  const casual =
    !o.layer &&
    [o.top, o.bottom, o.footwear].every((p) => eventWelcomes(p, ctx)) &&
    CASUAL_CLASSICS.some((outfit) => outfit.test(o));
  return casual ? 'effortless' : null;
}
