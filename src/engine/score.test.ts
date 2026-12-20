import { describe, expect, it } from 'vitest';
import type { Occasion } from '../data/occasions.ts';
import { failedGates } from './gates.ts';
import { BAD_SCORED, GOOD } from './golden.fixtures.ts';
import { resolve } from './resolve.ts';
import type { OutfitIds, PieceIds } from './resolve.ts';
import { DEFAULT_STYLE_OPTIONS } from './rules.ts';
import type { EvalContext, StyleOptions } from './rules.ts';
import { GOOD_THRESHOLD, SCORE_TERMS, WEIGHTS, canonPairs, scoreOutfit } from './score.ts';

const ctx = (occasion: Occasion = 'any', options: Partial<StyleOptions> = {}): EvalContext => ({
  occasion,
  options: { ...DEFAULT_STYLE_OPTIONS, ...options },
});

/** The score one term gives an outfit (0 when it doesn't fire). */
const term = (ids: OutfitIds, ruleId: string, c: EvalContext = ctx()): number =>
  scoreOutfit(resolve(ids), c).terms.find((t) => t.ruleId === ruleId)?.score ?? 0;

const canon = (ids: OutfitIds, c: EvalContext = ctx()): readonly string[] =>
  canonPairs(resolve(ids), c);

const outfit = (
  top: PieceIds,
  bottom: PieceIds,
  footwear: PieceIds,
  layer: PieceIds | null = null,
): OutfitIds => ({ layer, top, bottom, footwear });

const W = WEIGHTS;

const golden = (prefix: string) => {
  const f = [...GOOD, ...BAD_SCORED].find((g) => g.name.startsWith(`${prefix} `));
  if (!f) throw new Error(prefix);
  return f;
};

describe('score terms', () => {
  it('label every term with its school and kind, and never repeat an id', () => {
    for (const t of SCORE_TERMS) {
      expect(['consensus', 'one-school', 'heuristic']).toContain(t.school);
      expect(t.kind).toBe('score');
    }
    expect(new Set(SCORE_TERMS.map((t) => t.id)).size).toBe(SCORE_TERMS.length);
  });

  it('explain every term that fires, in one sentence', () => {
    for (const f of [...GOOD, ...BAD_SCORED]) {
      for (const t of scoreOutfit(resolve(f.ids), ctx(f.occasion)).terms) {
        expect(t.score).not.toBe(0);
        expect(t.note).toMatch(/^[A-Z].*\.$/);
      }
    }
  });

  it('add up to the score', () => {
    const s = scoreOutfit(resolve(golden('G3').ids), ctx('smart-casual'));
    expect(s.score).toBeCloseTo(
      s.terms.reduce((sum, t) => sum + t.score, 0),
      10,
    );
  });
});

describe('trousers mean trousers (owner decision 2026-12-13)', () => {
  const blazer: PieceIds = ['sport-coat', 'navy'];
  const shirt: PieceIds = ['ocbd', 'optic-white'];
  const loafers: PieceIds = ['derby', 'tobacco'];

  it('gives light trousers with mid-brown shoes to chinos, not to shorts', () => {
    expect(canon(outfit(shirt, ['chinos', 'khaki'], loafers))).toContain(
      'light-trousers-with-mid-brown-shoes',
    );
    expect(canon(outfit(shirt, ['shorts', 'khaki'], loafers))).not.toContain(
      'light-trousers-with-mid-brown-shoes',
    );
  });

  it('gives a navy jacket with grey trousers to trousers, not to shorts', () => {
    expect(canon(outfit(shirt, ['wool-trousers', 'mid-grey'], loafers, blazer))).toContain(
      'navy-jacket-with-grey-trousers',
    );
    expect(canon(outfit(shirt, ['shorts', 'mid-grey'], loafers, blazer))).not.toContain(
      'navy-jacket-with-grey-trousers',
    );
  });

  it('gives N5’s odd-trouser bonus to trousers, not to shorts', () => {
    expect(term(outfit(shirt, ['chinos', 'khaki'], loafers, blazer), 'N5-grey-odd-trouser')).toBe(
      W.secondOddTrouser,
    );
    expect(term(outfit(shirt, ['shorts', 'khaki'], loafers, blazer), 'N5-grey-odd-trouser')).toBe(
      0,
    );
    expect(
      term(outfit(shirt, ['shorts', 'mid-grey'], loafers, blazer), 'N5-grey-odd-trouser'),
    ).toBe(0);
  });
});

describe('canon', () => {
  const suit = (colour: string, shoe: string): OutfitIds => ({
    layer: ['suit', colour],
    top: ['dress-shirt', 'optic-white'],
    footwear: ['oxford', shoe],
  });

  it('finds every canon pair the business-formal uniform holds', () => {
    expect(canon(suit('navy', 'black'), ctx('business-formal'))).toEqual([
      'white-shirt-with-navy-or-grey-tailoring',
      'navy-with-black-or-dark-brown-shoes',
      'business-formal-template',
    ]);
    expect(canon(suit('charcoal', 'black'), ctx('business-formal'))).toEqual([
      'white-shirt-with-navy-or-grey-tailoring',
      'charcoal-with-black-shoes',
      'business-formal-template',
    ]);
  });

  it('counts navy with black shoes at level 5, or under the English school (N7, R11)', () => {
    const navyBlack = outfit(
      ['dress-shirt', 'optic-white'],
      ['wool-trousers', 'navy'],
      ['derby', 'black'],
    );
    const pair = 'navy-with-black-or-dark-brown-shoes';
    expect(canon(navyBlack, ctx('business-casual'))).not.toContain(pair);
    expect(canon(navyBlack, ctx('business-casual', { shoeSchool: 'english' }))).toContain(pair);
    expect(canon(navyBlack, ctx('business-formal'))).toContain(pair);
    const navyEspresso = outfit(
      ['dress-shirt', 'optic-white'],
      ['wool-trousers', 'navy'],
      ['derby', 'espresso'],
    );
    expect(canon(navyEspresso, ctx('business-casual'))).toContain(pair);
  });

  it('pairs a navy odd jacket with grey trousers, and grey with mid or dark brown', () => {
    const ids = outfit(
      ['ocbd', 'optic-white'],
      ['wool-trousers', 'mid-grey'],
      ['derby', 'espresso'],
      ['sport-coat', 'navy'],
    );
    expect(canon(ids, ctx('business-casual'))).toEqual([
      'navy-jacket-with-grey-trousers',
      'white-shirt-with-navy-or-grey-tailoring',
      'grey-with-brown-shoes',
    ]);
    const saddle = outfit(
      ['ocbd', 'optic-white'],
      ['chinos', 'mid-grey'],
      ['penny-loafer', 'saddle'],
    );
    expect(canon(saddle)).toEqual([]);
  });

  it('pairs khaki, stone or sand with tan, saddle or tobacco', () => {
    expect(
      canon(outfit(['ocbd', 'light-blue'], ['chinos', 'khaki'], ['penny-loafer', 'saddle'])),
    ).toEqual(['light-trousers-with-mid-brown-shoes']);
    expect(
      canon(outfit(['ocbd', 'light-blue'], ['chinos', 'khaki'], ['penny-loafer', 'espresso'])),
    ).toEqual([]);
  });

  it('pairs dark jeans with dark loafers or white leather sneakers', () => {
    const jeans = (shoe: PieceIds) =>
      canon(outfit(['crew-tee', 'ecru'], ['jeans', 'indigo-rinse'], shoe));
    expect(jeans(['penny-loafer', 'espresso'])).toEqual([
      'dark-jeans-with-loafers-or-white-sneakers',
    ]);
    expect(jeans(['penny-loafer', 'oxblood'])).toEqual([
      'dark-jeans-with-loafers-or-white-sneakers',
    ]);
    expect(jeans(['leather-sneaker', 'optic-white'])).toEqual([
      'dark-jeans-with-loafers-or-white-sneakers',
    ]);
    expect(jeans(['canvas-sneaker', 'optic-white'])).toEqual([]);
    expect(jeans(['penny-loafer', 'saddle'])).toEqual([]);
  });

  it('rewards the whitelisted high-low', () => {
    expect(canon(golden('G1').ids, ctx('smart-casual'))).toContain('high-low');
  });

  it('adds 4 per pair, capped at 8', () => {
    expect(term(suit('navy', 'black'), 'canon', ctx('business-formal'))).toBe(W.canonCap);
    expect(
      term(
        outfit(['ocbd', 'light-blue'], ['chinos', 'khaki'], ['penny-loafer', 'saddle']),
        'canon',
      ),
    ).toBe(W.canonPair);
  });
});

describe('colour and garment terms', () => {
  const shirt = (colour: string): PieceIds => ['dress-shirt', colour];

  it('charge a small cost for each rare colour', () => {
    const ids = outfit(shirt('coral'), ['chinos', 'stone'], ['penny-loafer', 'black']);
    expect(term(ids, 'rare-colour')).toBe(2 * W.rarePerPiece);
  });

  it('D17: charge a pick-only colour, so the check path names it but never blocks it', () => {
    const ids = outfit(['ocbd', 'black'], ['chinos', 'stone'], ['penny-loafer', 'espresso']);
    expect(term(ids, 'pick-only-colour')).toBe(W.pickOnly);
    expect(
      term(
        outfit(shirt('optic-white'), ['chinos', 'stone'], ['derby', 'tobacco']),
        'pick-only-colour',
      ),
    ).toBe(0);
  });

  it('D31: charge a colour the garment isn’t usually made in like a pick-only one, and as rare', () => {
    // A green formal shirt: not in any of the dress shirt's lists, but the user may own one
    const ids = outfit(['dress-shirt', 'sage'], ['wool-trousers', 'charcoal'], ['oxford', 'black']);
    expect(term(ids, 'pick-only-colour')).toBe(W.pickOnly);
    expect(term(ids, 'rare-colour')).toBe(W.rarePerPiece);
  });

  it('reward restraint: no accent in the clothing', () => {
    expect(
      term(outfit(shirt('optic-white'), ['chinos', 'stone'], ['derby', 'tobacco']), 'restraint'),
    ).toBe(W.restraint);
    expect(
      term(outfit(shirt('pale-pink'), ['chinos', 'stone'], ['derby', 'tobacco']), 'restraint'),
    ).toBe(W.restraint);
    expect(
      term(outfit(shirt('coral'), ['chinos', 'stone'], ['derby', 'tobacco']), 'restraint'),
    ).toBe(0);
  });

  it('N10: rewards similar intensity, penalises a wide chroma spread', () => {
    const tee = (colour: string, bottom: PieceIds) =>
      outfit(['crew-tee', colour], bottom, ['leather-sneaker', 'optic-white']);
    expect(term(tee('rust', ['jeans', 'light-wash']), 'N10-intensity')).toBe(W.intensityHarmony); // 0.069
    expect(term(tee('rust', ['chinos', 'stone']), 'N10-intensity')).toBe(0); // 0.094
    expect(term(tee('rust', ['chinos', 'slate']), 'N10-intensity')).toBe(W.intensityClash); // 0.101
    expect(term(tee('rust', ['chinos', 'charcoal']), 'N10-intensity')).toBe(0); // one chromatic piece
  });

  it('scores the distance from the event’s target, read at the nudged level', () => {
    const coral = golden('G7');
    expect(term(coral.ids, 'occasion', ctx(coral.occasion))).toBeCloseTo(W.occasionPerStep / 6, 10);
    expect(term(coral.ids, 'occasion', ctx('any'))).toBe(0);
  });

  it('R1: penalises an accent on the largest slot unless it is a dark accent', () => {
    expect(
      term(
        outfit(
          ['crew-tee', 'optic-white'],
          ['chinos', 'coral'],
          ['leather-sneaker', 'optic-white'],
        ),
        'R1-accent-on-largest',
      ),
    ).toBe(W.accentOnLargest);
    expect(
      term(
        outfit(
          ['crew-tee', 'optic-white'],
          ['chinos', 'burgundy'],
          ['leather-sneaker', 'optic-white'],
        ),
        'R1-accent-on-largest',
      ),
    ).toBe(0);
  });

  it('R2: penalises a Soft pair that blurs into one block (ΔE < 0.08)', () => {
    expect(
      term(
        outfit(['ocbd', 'ecru'], ['chinos', 'stone'], ['penny-loafer', 'espresso']),
        'R2-soft-blur',
      ),
    ).toBe(W.softBlur); // 0.052
    expect(
      term(
        outfit(shirt('coral'), ['chinos', 'sand'], ['penny-loafer', 'espresso']),
        'R2-soft-blur',
      ),
    ).toBe(0); // 0.127
  });

  it('R3: only with Temperature-matched on, penalises warm and cool colours crossing', () => {
    const ids = outfit(shirt('lavender'), ['chinos', 'coral'], ['penny-loafer', 'espresso']);
    expect(term(ids, 'R3-temperature')).toBe(0);
    expect(term(ids, 'R3-temperature', ctx('any', { temperatureMatched: true }))).toBe(
      W.temperature,
    );
  });

  it('R6a: penalises two chromatic garments of complementary hue', () => {
    expect(
      term(
        outfit(['ocbd', 'light-blue'], ['chinos', 'rust'], ['penny-loafer', 'espresso']),
        'R6a-complementary',
      ),
    ).toBe(W.complementary); // 196°
    expect(
      term(
        outfit(['ocbd', 'light-blue'], ['chinos', 'khaki'], ['penny-loafer', 'espresso']),
        'R6a-complementary',
      ),
    ).toBe(0); // 161°, but khaki is a neutral
  });

  it('R8: penalises shoes much lighter than the trousers, exempting light sneakers', () => {
    // saddle 0.522 over navy 0.288: 0.104 past the 0.13 allowance
    expect(
      term(
        outfit(['ocbd', 'optic-white'], ['chinos', 'navy'], ['penny-loafer', 'saddle']),
        'R8-lighter-shoe',
      ),
    ).toBeCloseTo((0.104 / 0.05) * W.lighterShoePer005, 2);
    expect(
      term(
        outfit(['ocbd', 'optic-white'], ['chinos', 'navy'], ['penny-loafer', 'chocolate']),
        'R8-lighter-shoe',
      ),
    ).toBe(0); // 0.107
    expect(
      term(
        outfit(['ocbd', 'optic-white'], ['chinos', 'navy'], ['leather-sneaker', 'optic-white']),
        'R8-lighter-shoe',
      ),
    ).toBe(0);
  });

  it('R9, R11: oxblood is soft-penalised with black and light grey, and favoured with navy', () => {
    const oxblood = (bottom: string) =>
      outfit(['ocbd', 'optic-white'], ['chinos', bottom], ['penny-loafer', 'oxblood']);
    expect(term(oxblood('black'), 'R9-oxblood-with-black')).toBe(W.oxbloodWithBlack);
    expect(term(oxblood('light-grey'), 'R11-oxblood-with-light-grey')).toBe(W.oxbloodWithLightGrey);
    expect(term(oxblood('navy'), 'R11-oxblood-with-navy')).toBe(W.oxbloodWithNavy);
  });

  it('R10: penalises black smooth leather with khaki, stone, sand, olive or moss', () => {
    expect(
      term(
        outfit(['ocbd', 'optic-white'], ['chinos', 'khaki'], ['penny-loafer', 'black']),
        'R10-black-with-country',
      ),
    ).toBe(W.blackWithCountry);
    expect(
      term(
        outfit(['ocbd', 'optic-white'], ['chinos', 'khaki'], ['leather-sneaker', 'black']),
        'R10-black-with-country',
      ),
    ).toBe(0);
  });

  it('R7: light browns lose a point at business levels (black > dark brown > … > tan)', () => {
    const ids = outfit(
      shirt('optic-white'),
      ['wool-trousers', 'mid-grey'],
      ['penny-loafer', 'saddle'],
    );
    expect(term(ids, 'R7-light-brown-at-business', ctx('business-casual'))).toBe(
      W.lightBrownAtBusiness,
    );
    expect(term(ids, 'R7-light-brown-at-business', ctx('smart-casual'))).toBe(0);
  });
});

describe('layer terms', () => {
  it('R12: the layer must read as its own plane unless the outfit is Tonal', () => {
    expect(
      term(
        outfit(
          ['crew-tee', 'optic-white'],
          ['chinos', 'navy'],
          ['leather-sneaker', 'optic-white'],
          ['chore-jacket', 'ecru'],
        ),
        'R12-layer-separation',
      ),
    ).toBe(W.layerSeparation); // 0.076
    expect(
      term(
        outfit(
          ['crew-tee', 'optic-white'],
          ['chinos', 'navy'],
          ['leather-sneaker', 'optic-white'],
          ['chore-jacket', 'navy'],
        ),
        'R12-layer-separation',
      ),
    ).toBe(0);
  });

  it('R13: an accent layer needs a neutral top and bottom', () => {
    expect(
      term(
        outfit(
          ['crew-tee', 'coral'],
          ['chinos', 'navy'],
          ['leather-sneaker', 'optic-white'],
          ['chore-jacket', 'rust'],
        ),
        'R13-accent-layer',
      ),
    ).toBe(W.accentLayer);
    expect(
      term(
        outfit(
          ['crew-tee', 'optic-white'],
          ['chinos', 'navy'],
          ['leather-sneaker', 'optic-white'],
          ['chore-jacket', 'rust'],
        ),
        'R13-accent-layer',
      ),
    ).toBe(0);
  });

  it('N1: in tailoring at level 4 and above, the shirt is well lighter than the jacket', () => {
    const ids = outfit(
      ['dress-shirt', 'sky-blue'],
      ['wool-trousers', 'charcoal'],
      ['derby', 'black'],
      ['sport-coat', 'mid-grey'],
    );
    expect(term(ids, 'N1-shirt-lighter-than-jacket', ctx('business-casual'))).toBe(W.shirtLighter); // 0.189
    expect(term(ids, 'N1-shirt-lighter-than-jacket', ctx('smart-casual'))).toBe(0);
  });

  it('N1 passes a white shirt under any jacket: no shirt is lighter', () => {
    const suit = (shirt: string) => ({
      layer: ['suit', 'light-grey'] as const,
      top: ['dress-shirt', shirt] as const,
      bottom: null,
      footwear: ['oxford', 'espresso'] as const,
    });
    const n1 = (shirt: string) =>
      term(suit(shirt), 'N1-shirt-lighter-than-jacket', ctx('business-formal'));
    expect(n1('optic-white')).toBe(0); // 0.142
    expect(n1('pale-pink')).toBe(W.shirtLighter); // 0.082
  });

  it('N1 is about shirts: a dark sweater under a jacket isn’t one', () => {
    const ids = outfit(
      ['crew-knit', 'forest'],
      ['wool-trousers', 'light-grey'],
      ['penny-loafer', 'espresso'],
      ['sport-coat', 'navy'],
    );
    expect(term(ids, 'N1-shirt-lighter-than-jacket', ctx('business-casual'))).toBe(0);
  });

  it('N3: an odd jacket must not match its trousers', () => {
    const coat = (jacket: string, trousers: string) =>
      outfit(
        ['ocbd', 'optic-white'],
        ['wool-trousers', trousers],
        ['derby', 'espresso'],
        ['sport-coat', jacket],
      );
    expect(term(coat('camel', 'khaki'), 'N3-odd-jacket-matches-trousers')).toBe(W.oddJacketMatch); // same family, 0.096
    expect(term(coat('navy', 'navy'), 'N3-odd-jacket-matches-trousers')).toBe(W.oddJacketMatch);
    expect(term(coat('navy', 'charcoal'), 'N3-odd-jacket-matches-trousers')).toBe(0); // different families
  });

  it('N4 and N5: a dark odd jacket over lighter grey trousers earns small bonuses', () => {
    const coat = (jacket: string, trousers: string) =>
      outfit(
        ['ocbd', 'optic-white'],
        ['wool-trousers', trousers],
        ['derby', 'espresso'],
        ['sport-coat', jacket],
      );
    expect(term(coat('navy', 'mid-grey'), 'N4-dark-over-light')).toBe(W.darkOverLight);
    expect(term(coat('navy', 'mid-grey'), 'N5-grey-odd-trouser')).toBe(W.greyOddTrouser);
    expect(term(coat('navy', 'cream'), 'N5-grey-odd-trouser')).toBe(W.secondOddTrouser);
    // Flusser's first alternative to grey is tan (p. 114): khaki in the library.
    expect(term(coat('navy', 'khaki'), 'N5-grey-odd-trouser')).toBe(W.secondOddTrouser);
    expect(term(coat('navy', 'stone'), 'N5-grey-odd-trouser')).toBe(0);
    expect(term(coat('mid-grey', 'charcoal'), 'N5-grey-odd-trouser')).toBe(0);
  });
});

describe('style options and occasion notes', () => {
  it('N7 English: brown shoes with charcoal or navy lose points', () => {
    const ids = outfit(
      ['dress-shirt', 'optic-white'],
      ['wool-trousers', 'charcoal'],
      ['derby', 'espresso'],
    );
    expect(term(ids, 'N7-english-brown', ctx('business-casual', { shoeSchool: 'english' }))).toBe(
      W.englishBrown,
    );
    expect(term(ids, 'N7-english-brown', ctx('business-casual'))).toBe(0);
  });

  it('N7 Continental: navy at level 5 takes dark brown before black', () => {
    const ids: OutfitIds = {
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      footwear: ['oxford', 'black'],
    };
    expect(term(ids, 'N7-continental-navy-black', ctx('business-formal'))).toBe(
      W.continentalNavyBlack,
    );
    expect(
      term(ids, 'N7-continental-navy-black', ctx('business-formal', { shoeSchool: 'english' })),
    ).toBe(0);
  });

  it('D10: contested pairings take a penalty', () => {
    expect(
      term(
        outfit(
          ['ocbd', 'optic-white'],
          ['chinos', 'stone'],
          ['leather-sneaker', 'optic-white'],
          ['sport-coat', 'navy'],
        ),
        'D10-structured-coat-with-sneakers',
      ),
    ).toBe(W.contested);
    expect(
      term(
        outfit(
          ['polo', 'optic-white'],
          ['chinos', 'stone'],
          ['penny-loafer', 'espresso'],
          ['unstructured-blazer', 'navy'],
        ),
        'D10-polo-under-blazer',
      ),
    ).toBe(W.contested);
    expect(
      term(
        outfit(['ocbd', 'optic-white'], ['chinos', 'navy'], ['derby', 'black']),
        'D10-black-shoes-at-smart-casual',
        ctx('smart-casual'),
      ),
    ).toBe(W.blackAtSmartCasual);
  });

  it('a full suit ranks below separates at business casual', () => {
    const ids: OutfitIds = {
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      footwear: ['derby', 'espresso'],
    };
    expect(term(ids, 'suit-at-business-casual', ctx('business-casual'))).toBe(W.suitAtFour);
    expect(term(ids, 'suit-at-business-casual', ctx('business-formal'))).toBe(0);
  });
});

describe('golden fixtures', () => {
  it.each(GOOD.map((f) => [f.name, f] as const))('%s scores above the threshold', (_n, f) => {
    expect(scoreOutfit(resolve(f.ids), ctx(f.occasion)).score).toBeGreaterThan(GOOD_THRESHOLD);
  });

  it.each(BAD_SCORED.map((f) => [f.name, f] as const))('%s scores below the threshold', (_n, f) => {
    const o = resolve(f.ids);
    expect(failedGates(o, ctx(f.occasion))).toEqual([]);
    expect(scoreOutfit(o, ctx(f.occasion)).score).toBeLessThan(GOOD_THRESHOLD);
  });

  it('B1 and B3 are caught by R10, as the rules say', () => {
    for (const f of BAD_SCORED) {
      expect(term(f.ids, 'R10-black-with-country', ctx(f.occasion))).toBe(W.blackWithCountry);
    }
  });
});
