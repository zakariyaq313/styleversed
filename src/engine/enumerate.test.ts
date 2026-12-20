import { describe, expect, it } from 'vitest';
import { GARMENTS, coveredSlots, suggestedColors } from '../data/garments.ts';
import { colourLeanAt } from '../data/eventColours.ts';
import { leanAt } from '../data/eventLeans.ts';
import { EVENTS } from '../data/occasions.ts';
import type { ColorId } from '../data/colors.ts';
import { weatherLeanAt, type Weather } from '../data/weather.ts';
import { HOW_OPTIONS } from '../state/how.ts';
import { rankAll } from './enumerate.ts';
import type { RankRequest, SlotChoice } from './enumerate.ts';
import { GATES, failedGates } from './gates.ts';
import { contrastBand, outfitLevel } from './metrics.ts';
import { DEFAULT_PREFS } from './prefs.ts';
import { compareRanked } from './rank.ts';
import { resolve } from './resolve.ts';
import type { OutfitIds, PieceIds, ResolvedOutfit } from './resolve.ts';
import { CANON, SCORE_TERMS, scoreOutfit } from './score.ts';
import type { Scored } from './score.ts';
import type { EvalContext, Read, Rule } from './rules.ts';

type Slot = 'layer' | 'top' | 'bottom' | 'footwear';
const SLOT_IDS: readonly Slot[] = ['layer', 'top', 'bottom', 'footwear'];

const isSuit = (garmentId: string): boolean => {
  const g = GARMENTS.find((x) => x.id === garmentId);
  return !!g && g.slot !== 'bottom' && coveredSlots(g).includes('bottom');
};

/** The pieces a slot may hold for a request, built independently of the enumerator. */
function naiveCandidates(
  slot: Slot,
  choice: SlotChoice | undefined,
  event?: string,
  weather: Weather = 'any',
): (PieceIds | null)[] {
  if (choice === 'none') return [null];
  if (choice?.colorId) return [[choice.garmentId, choice.colorId]];
  const garments = GARMENTS.filter((g) =>
    choice
      ? g.id === choice.garmentId
      : g.slot === slot &&
        !(slot === 'bottom' && isSuit(g.id)) &&
        leanAt(g.id, event) !== 'never' &&
        weatherLeanAt(g.id, weather) !== 'never',
  );
  const pieces = garments.flatMap((g) =>
    suggestedColors(g)
      .filter((c) => colourLeanAt(g, c, event) !== 'never')
      .map((c): PieceIds => [g.id, c]),
  );
  const none = slot === 'layer' && !choice && leanAt('none', event) !== 'never';
  return none ? [null, ...pieces] : pieces;
}

/** The reference: every combination, resolved, gated and scored one by one, then sorted. */
function naiveRanking({ chosen, ctx }: RankRequest): Scored[] {
  const [layers, tops, bottoms, shoes] = SLOT_IDS.map((s) =>
    naiveCandidates(s, chosen[s], ctx.event, ctx.prefs?.weather),
  );
  const out: Scored[] = [];
  for (const layer of layers ?? []) {
    const suit = !!layer && isSuit(layer[0]);
    if (suit && chosen.bottom) continue;
    for (const top of tops ?? []) {
      for (const bottom of suit ? [null] : (bottoms ?? [])) {
        for (const footwear of shoes ?? []) {
          if (!top || !footwear) continue;
          const ids: OutfitIds = { layer, top, bottom, footwear };
          const o = resolve(ids);
          if (failedGates(o, ctx).length === 0) out.push(scoreOutfit(o, ctx));
        }
      }
    }
  }
  return out.sort(compareRanked);
}

const ctx = (occasion: EvalContext['occasion'], english = false, temp = false): EvalContext => ({
  occasion,
  options: { shoeSchool: english ? 'english' : 'continental', temperatureMatched: temp },
});
const pick = (garmentId: string, colorId?: ColorId): SlotChoice =>
  colorId ? { garmentId, colorId } : { garmentId };

const OCCASIONS = [
  'lounge',
  'casual',
  'smart-casual',
  'business-casual',
  'business-formal',
  'any',
] as const;

const REQUESTS: [string, RankRequest][] = [
  // Every event's leans, what it never suggests, and where its classic pairs count (D41).
  ...EVENTS.map(({ id, occasion }): [string, RankRequest] => [
    `two pieces for ${id}`,
    {
      chosen:
        id === 'home'
          ? { top: pick('crew-tee', 'ecru'), bottom: pick('sweatpants') }
          : { top: pick('ocbd', 'light-blue'), footwear: pick('suede-loafer', 'chocolate') },
      ctx: { occasion, event: id },
    },
  ]),
  [
    'a suit for an interview',
    {
      chosen: { layer: pick('suit'), top: pick('dress-shirt', 'light-blue') },
      ctx: { occasion: 'business-formal', event: 'interview' },
    },
  ],
  // The time of day turns a wedding's palette (D59), and its range reaches down to separates.
  ...(['day', 'evening'] as const).flatMap((time): [string, RankRequest][] => {
    const wedding = { occasion: 'business-formal', event: 'wedding', time } as const;
    return [
      [`any suit for a wedding, ${time}`, { chosen: { layer: pick('suit') }, ctx: wedding }],
      [
        `a blazer and loafers for a wedding, ${time}`,
        {
          chosen: {
            layer: pick('unstructured-blazer', 'navy'),
            footwear: pick('penny-loafer', 'tobacco'),
          },
          ctx: wedding,
        },
      ],
    ];
  }),
  [
    'a sweater and loafers for an evening party',
    {
      chosen: { top: pick('crew-knit'), footwear: pick('penny-loafer', 'espresso') },
      ctx: { occasion: 'business-casual', event: 'party' },
    },
  ],
  // The look and the colour approach (D60), where the event gives way and where it wins.
  ...[
    ...HOW_OPTIONS.look.map(({ value }) => ({ look: value })),
    ...HOW_OPTIONS.colour.map(({ value }) => ({ colour: value })),
    ...HOW_OPTIONS.weather.map(({ value }) => ({ weather: value })),
    { look: 'rugged', colour: 'earthy' } as const,
    { look: 'classic', weather: 'cold' } as const,
  ].flatMap((answer): [string, RankRequest][] => {
    const prefs = { ...DEFAULT_PREFS, ...answer };
    const said = Object.values(answer).join(' and ');
    return [
      [
        `a camel sweater and dark jeans among friends, ${said}`,
        {
          chosen: { top: pick('crew-knit', 'camel'), bottom: pick('jeans', 'dark-wash') },
          ctx: { occasion: 'smart-casual', event: 'friends', prefs },
        },
      ],
      [
        `a green sweater and loafers for a party, ${said}`,
        {
          chosen: {
            top: pick('crew-knit', 'forest'),
            footwear: pick('penny-loafer', 'espresso'),
          },
          ctx: { occasion: 'business-casual', event: 'party', prefs },
        },
      ],
    ];
  }),
  [
    'a piece that is never right: a formal shirt for a weekend out',
    {
      chosen: { top: pick('dress-shirt', 'optic-white'), bottom: pick('jeans', 'indigo-rinse') },
      ctx: { occasion: 'casual', event: 'weekend' },
    },
  ],
  ...OCCASIONS.map((o): [string, RankRequest] => [
    `white OCBD + chocolate Derbies at ${o}`,
    {
      chosen: { top: pick('ocbd', 'optic-white'), footwear: pick('derby', 'chocolate') },
      ctx: ctx(o),
    },
  ]),
  ...[false, true].flatMap((english) =>
    (['business-casual', 'business-formal'] as const).map((o): [string, RankRequest] => [
      `light-blue dress shirt + grey wool at ${o}${english ? ', English' : ''}`,
      {
        chosen: {
          top: pick('dress-shirt', 'light-blue'),
          bottom: pick('wool-trousers', 'mid-grey'),
        },
        ctx: ctx(o, english),
      },
    ]),
  ),
  [
    'a navy suit fills the bottom',
    {
      chosen: { layer: pick('suit', 'navy'), top: pick('dress-shirt', 'optic-white') },
      ctx: ctx('business-formal'),
    },
  ],
  [
    'no layer, navy tee and jeans',
    {
      chosen: { layer: 'none', top: pick('crew-tee', 'navy'), bottom: pick('jeans') },
      ctx: ctx('casual'),
    },
  ],
  [
    'a garment without a colour: dress shirt + black Oxfords',
    {
      chosen: { top: pick('dress-shirt'), footwear: pick('oxford', 'black') },
      ctx: ctx('business-formal'),
    },
  ],
  [
    'temperature-matched, coral shirt + sand chinos',
    {
      chosen: { top: pick('ocbd', 'coral'), bottom: pick('chinos', 'sand') },
      ctx: ctx('smart-casual', false, true),
    },
  ],
  [
    'a colour outside the lists (D31): sage dress shirt + stone chinos',
    {
      chosen: { top: pick('dress-shirt', 'sage'), bottom: pick('chinos', 'stone') },
      ctx: ctx('smart-casual'),
    },
  ],
  [
    'the owner’s burgundy shirt + light-grey wool (G10)',
    {
      chosen: { top: pick('dress-shirt', 'burgundy'), bottom: pick('wool-trousers', 'light-grey') },
      ctx: ctx('any'),
    },
  ],
  [
    'one pin at business formal: white dress shirt',
    { chosen: { top: pick('dress-shirt', 'optic-white') }, ctx: ctx('business-formal') },
  ],
  [
    'shoes chosen, everything else free but no jacket: black Oxfords, English',
    {
      chosen: { layer: 'none', footwear: pick('oxford', 'black') },
      ctx: ctx('business-casual', true),
    },
  ],
];

describe('rankAll matches the one-by-one reference exactly', () => {
  it.each(REQUESTS)('%s', { timeout: 120_000 }, (_name, request) => {
    const expected = naiveRanking(request);
    const list = rankAll(request);
    expect(list.size).toBe(expected.length);
    for (let i = 0; i < expected.length; i++) {
      const want = expected[i];
      if (!want) continue;
      const got = list.at(i);
      if (got.outfit.key !== want.outfit.key) {
        expect.fail(
          `rank ${String(i)}: got ${got.outfit.key} (${String(list.score(i))}), want ${want.outfit.key} (${String(want.score)})`,
        );
      }
      expect(list.score(i)).toBeCloseTo(want.score, 9);
      expect(got.score).toBeCloseTo(want.score, 9);
      expect(got.rank).toBe(i);
    }
  });
});

it('the reference requests cover a real spread of outfits', () => {
  // Derbies (levels 3–5) can't be worn to lounge (1–2); every other request has outfits
  const empty = new Set(['white OCBD + chocolate Derbies at lounge']);
  for (const [name, request] of REQUESTS) {
    expect.soft(rankAll(request).size > 0, name).toBe(!empty.has(name));
  }
  expect(REQUESTS.reduce((sum, [, r]) => sum + rankAll(r).size, 0)).toBeGreaterThan(20000);
});

describe('rankAll', () => {
  const request: RankRequest = {
    chosen: { top: pick('ocbd', 'optic-white'), footwear: pick('derby', 'chocolate') },
    ctx: ctx('smart-casual'),
  };

  it('is deterministic', () => {
    const a = rankAll(request);
    const b = rankAll(request);
    expect(a.size).toBe(b.size);
    for (let i = 0; i < a.size; i++) expect(a.at(i).outfit.key).toBe(b.at(i).outfit.key);
  });

  it('keeps every chosen piece, and never lets a gated outfit through', () => {
    const list = rankAll(request);
    for (let i = 0; i < list.size; i++) {
      const { outfit } = list.at(i);
      expect(outfit.top.garment.id).toBe('ocbd');
      expect(outfit.top.color.id).toBe('optic-white');
      expect(outfit.footwear.color.id).toBe('chocolate');
      expect(failedGates(outfit, request.ctx)).toEqual([]);
    }
  });

  it('needs at least one chosen piece (CLAUDE.md §7.11)', () => {
    expect(() => rankAll({ chosen: {}, ctx: ctx('any') })).toThrow(/at least one/);
    expect(() => rankAll({ chosen: { layer: 'none' }, ctx: ctx('any') })).toThrow(/at least one/);
  });

  it('rejects a suit chosen together with separate trousers', () => {
    expect(() =>
      rankAll({
        chosen: { layer: pick('suit', 'navy'), bottom: pick('chinos', 'stone') },
        ctx: ctx('any'),
      }),
    ).toThrow(/suit/);
  });

  it('returns an empty list when nothing passes, rather than failing', () => {
    // Sweatpants are lounge wear; an interview window (4–5) admits nothing with them
    const list = rankAll({
      chosen: { bottom: pick('sweatpants', 'black') },
      ctx: ctx('business-formal'),
    });
    expect(list.size).toBe(0);
  });
});

/** A few hundred varied outfits that pass the gates, to probe rules with. */
function sampleOutfits(): ResolvedOutfit[] {
  const out: ResolvedOutfit[] = [];
  for (const [, request] of REQUESTS) {
    const list = rankAll(request);
    const step = Math.max(1, Math.floor(list.size / 40));
    for (let i = 0; i < list.size; i += step) out.push(list.at(i).outfit);
  }
  return out;
}

/** The same outfit with one slot changed, or null if that makes no valid outfit. */
function withSlot(o: ResolvedOutfit, slot: Slot, piece: PieceIds | null): ResolvedOutfit | null {
  const ids = (p: ResolvedOutfit[Slot]): PieceIds | null => (p ? [p.garment.id, p.color.id] : null);
  const suit = o.layer?.garment === o.bottom.garment;
  const next: OutfitIds = {
    layer: ids(o.layer),
    top: ids(o.top) ?? ['ocbd', 'navy'],
    bottom: suit ? null : ids(o.bottom),
    footwear: ids(o.footwear) ?? ['derby', 'black'],
  };
  if (slot === 'top' || slot === 'footwear') {
    if (!piece) return null;
    next[slot] = piece;
  } else {
    next[slot] = piece;
  }
  try {
    return resolve(next);
  } catch {
    return null;
  }
}

const ALL_PIECES: Record<Slot, PieceIds[]> = {
  layer: [],
  top: [],
  bottom: [],
  footwear: [],
};
for (const g of GARMENTS) {
  for (const c of suggestedColors(g)) ALL_PIECES[g.slot as Slot].push([g.id, c]);
}

describe('each rule reads only what it declares (the enumerator reuses results on that promise)', () => {
  const outfits = sampleOutfits();
  const ctxs = [ctx('business-casual'), ctx('any', true, true), ctx('smart-casual')];
  const rules: {
    id: string;
    reads: readonly Read[];
    value(o: ResolvedOutfit, c: EvalContext): number;
  }[] = [
    ...[...GATES, ...SCORE_TERMS].map((r: Rule) => ({
      id: r.id,
      reads: r.reads,
      value: (o: ResolvedOutfit, c: EvalContext) => {
        const res = r.evaluate(o, c);
        return res.pass ? res.score : res.score - 1000;
      },
    })),
    ...CANON.map((p) => ({
      id: `canon:${p.id}`,
      reads: p.reads,
      value: (o: ResolvedOutfit, c: EvalContext) => Number(p.holds(o, c)),
    })),
  ];

  it.each(rules.map((r) => [r.id, r] as const))('%s', (_id, rule) => {
    let probes = 0;
    for (const c of ctxs) {
      outfits.forEach((o, n) => {
        const before = rule.value(o, c);
        const level = outfitLevel(o, c.occasion);
        for (const slot of SLOT_IDS.filter((s) => !rule.reads.includes(s))) {
          const options = ALL_PIECES[slot];
          const piece = options[(n * 7 + slot.length * 13) % options.length] ?? null;
          for (const p of slot === 'layer' ? [piece, null] : [piece]) {
            // A suit fills the bottom too, so swapping it changes more than the layer
            if (
              slot === 'layer' &&
              (o.layer?.garment === o.bottom.garment || (p && isSuit(p[0])))
            ) {
              continue;
            }
            const changed = withSlot(o, slot, p);
            if (!changed) continue;
            const after = outfitLevel(changed, c.occasion);
            if (rule.reads.includes('level') && after.base !== level.base) continue;
            if (rule.reads.includes('nudged') && after.nudged !== level.nudged) continue;
            probes++;
            const v = rule.value(changed, c);
            if (v !== before) {
              expect.fail(
                `${rule.id} changed when only the ${slot} changed: ${o.key} → ${changed.key}`,
              );
            }
          }
        }
      });
    }
    if (SLOT_IDS.some((slot) => !rule.reads.includes(slot))) expect(probes).toBeGreaterThan(50);
  });
});

describe('RankedList.outfit', () => {
  it('resolves the outfit at a rank without scoring it, the same as at()', () => {
    const list = rankAll({
      chosen: { top: pick('ocbd', 'optic-white') },
      ctx: ctx('smart-casual'),
    });
    for (const r of [0, 1, 7, 500, list.size - 1]) {
      expect(list.outfit(r).key).toBe(list.at(r).outfit.key);
    }
    expect(() => list.outfit(list.size)).toThrow(RangeError);
  });
});

describe('RankedList.band', () => {
  it("gives each rank's contrast band, the same as from its outfit", () => {
    for (const [occasion, chosen] of [
      ['smart-casual', { top: pick('ocbd', 'optic-white') }],
      ['business-formal', { layer: pick('suit', 'navy') }],
    ] as const) {
      const list = rankAll({ chosen, ctx: ctx(occasion) });
      for (let r = 0; r < list.size; r += Math.max(1, Math.floor(list.size / 300))) {
        const o = list.outfit(r);
        expect(list.band(r)).toBe(contrastBand(o.top.color, o.bottom.color));
      }
    }
  });
});

describe('RankedList.nextInBand', () => {
  it('finds the first rank at or after a point in a band, the same as scanning', () => {
    const list = rankAll({
      chosen: { top: pick('dress-shirt', 'coral') },
      ctx: ctx('business-casual'),
    });
    for (const band of ['high', 'balanced', 'soft'] as const) {
      for (const from of [0, 1, 17, 400, list.size - 1, list.size]) {
        let r = from;
        while (r < list.size && list.band(r) !== band) r++;
        expect(list.nextInBand(band, from)).toBe(r < list.size ? r : null);
      }
    }
  });
});
