/**
 * What each look and each colour approach calls for (D46, D60). The rows are copied from
 * docs/styling-rules.md, "Looks and colour approach", and looks.test.ts compares them. Heuristic:
 * the looks are widely named, but no source defines them in solid colours.
 */
import type { ColorId } from './colors';

export type Look = 'any' | 'classic' | 'smart-casual' | 'rugged' | 'minimal' | 'relaxed';
export type ColourApproach = 'any' | 'neutrals' | 'earthy' | 'pop';

interface LookDef {
  /** The garments that make the look, and the ones it stays away from. */
  wears: readonly string[];
  avoids: readonly string[];
  /** Worn only when it's cold (D61). */
  wearsInCold?: readonly string[];
  /** Its palette, for the clothing. Empty: any colours do. */
  colours: readonly ColorId[];
  avoidsColours: readonly ColorId[];
}

// prettier-ignore
export const LOOKS: Readonly<Record<Exclude<Look, 'any'>, LookDef>> = {
  classic: {
    wears: ['suit', 'sport-coat', 'dress-shirt', 'ocbd', 'crew-knit', 'wool-trousers', 'chinos', 'oxford', 'derby', 'penny-loafer'],
    avoids: ['sweatpants', 'shorts', 'canvas-sneaker', 'running-sneaker', 'bomber'],
    wearsInCold: ['overcoat'],
    colours: ['navy', 'light-grey', 'mid-grey', 'charcoal', 'optic-white', 'light-blue', 'tobacco', 'chocolate', 'espresso', 'dark-wash', 'indigo-rinse'],
    avoidsColours: [],
  },
  'smart-casual': {
    wears: ['sport-coat', 'unstructured-blazer', 'ocbd', 'crew-knit', 'jeans', 'chinos', 'penny-loafer', 'suede-loafer', 'chukka', 'suede-chelsea', 'leather-sneaker'],
    avoids: ['running-sneaker'],
    colours: [],
    avoidsColours: [],
  },
  rugged: {
    wears: ['chore-jacket', 'denim-jacket', 'crew-tee', 'sweatshirt', 'ocbd', 'jeans', 'chinos', 'chukka', 'chelsea-boot', 'suede-chelsea'],
    avoids: ['suit', 'dress-shirt', 'oxford', 'running-sneaker'],
    colours: ['olive', 'khaki', 'stone', 'tan', 'tobacco', 'chocolate', 'espresso', 'rust', 'cream', 'indigo-rinse', 'dark-wash', 'mid-wash'],
    avoidsColours: ['red', 'coral', 'salmon', 'dusty-pink', 'teal', 'cornflower', 'mid-blue'],
  },
  minimal: {
    wears: ['crew-tee', 'crew-knit', 'wool-trousers', 'chinos', 'jeans', 'leather-sneaker', 'chelsea-boot'],
    avoids: ['polo', 'canvas-sneaker', 'running-sneaker'],
    wearsInCold: ['overcoat'],
    colours: ['black', 'washed-black', 'optic-white', 'light-grey', 'mid-grey', 'charcoal', 'navy', 'dark-wash', 'indigo-rinse'],
    avoidsColours: ['red', 'coral', 'salmon', 'dusty-pink', 'teal', 'cornflower', 'mid-blue', 'mustard', 'ochre', 'rust', 'brick', 'terracotta'],
  },
  relaxed: {
    wears: ['bomber', 'denim-jacket', 'crew-tee', 'sweatshirt', 'polo', 'sweatpants', 'shorts', 'jeans', 'leather-sneaker', 'canvas-sneaker', 'running-sneaker'],
    avoids: ['suit', 'sport-coat', 'unstructured-blazer', 'overcoat', 'wool-trousers', 'oxford', 'derby', 'penny-loafer', 'chelsea-boot', 'suede-loafer', 'suede-chelsea', 'chukka'],
    colours: [],
    avoidsColours: [],
  },
};

/** What "Earthy" asks for: the browns and olives, with cream and ecru. */
// prettier-ignore
export const EARTHY: readonly ColorId[] = [
  'cream', 'ecru', 'stone', 'sand', 'khaki', 'camel', 'tan', 'snuff', 'taupe', 'saddle', 'tobacco', 'chocolate', 'espresso', 'olive', 'moss',
];
