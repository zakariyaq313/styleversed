import { describe, expect, it } from 'vitest';
import { COLORS, type ShopperFamily } from '../data/colors';
import type { Occasion } from '../data/occasions';
import { whyEmpty, whyEmptyWhole } from './empty';
import { rankAll, slotCandidates, type RankRequest, type RankedList } from './enumerate';
import { AVOIDABLE, DEFAULT_PREFS, type Prefs } from './prefs';
import type { ResolvedOutfit } from './resolve';
import { ALL_SLOTS, type EvalContext } from './rules';
import { swaps } from './swaps';
import { rankWhole, seedsFor } from './whole';

const FAMILY = new Map(COLORS.map((c) => [c.id as string, c.shopperFamily]));
const familyOf = (id: string): ShopperFamily | undefined => FAMILY.get(id);

const ctx = (occasion: Occasion, prefs?: Partial<Prefs>): EvalContext =>
  prefs ? { occasion, prefs: { ...DEFAULT_PREFS, ...prefs } } : { occasion };

/** Every outfit of a list, in rank order, as keys and scores. */
const all = (list: RankedList): [string, number][] =>
  Array.from({ length: list.size }, (_, r) => [list.outfit(r).key, list.score(r)]);
const head = (list: RankedList, n: number): [string, number][] =>
  Array.from({ length: Math.min(n, list.size) }, (_, r) => [list.outfit(r).key, list.score(r)]);

/** Two chosen pieces: small enough lists to compare whole. */
const SMALL: RankRequest['chosen'][] = [
  {
    top: { garmentId: 'ocbd', colorId: 'light-blue' },
    bottom: { garmentId: 'chinos', colorId: 'khaki' },
  },
  {
    top: { garmentId: 'crew-tee', colorId: 'optic-white' },
    footwear: { garmentId: 'leather-sneaker', colorId: 'optic-white' },
  },
  { layer: { garmentId: 'sport-coat', colorId: 'navy' }, footwear: { garmentId: 'derby' } },
];
const EVENTS: Occasion[] = ['casual', 'smart-casual', 'business-casual', 'business-formal', 'any'];

const suggested = (o: ResolvedOutfit, chosen: RankRequest['chosen']) =>
  ALL_SLOTS.flatMap((s) => {
    const c = chosen[s];
    const p = o[s];
    return p && !(c && c !== 'none' && c.colorId) ? [p] : [];
  });

describe('default preferences change nothing (the identity test)', () => {
  it.each(EVENTS)('ranks every outfit exactly as before, two pieces chosen (%s)', (occasion) => {
    for (const chosen of SMALL) {
      expect(all(rankAll({ chosen, ctx: ctx(occasion, {}) }))).toEqual(
        all(rankAll({ chosen, ctx: ctx(occasion) })),
      );
    }
  });

  it('ranks the largest lists the same (one chosen piece, smart casual)', () => {
    const chosen = { top: { garmentId: 'ocbd', colorId: 'light-blue' as const } };
    const before = rankAll({ chosen, ctx: ctx('smart-casual') });
    const after = rankAll({ chosen, ctx: ctx('smart-casual', {}) });
    expect(after.size).toBe(before.size);
    expect(head(after, 500)).toEqual(head(before, 500));
  });

  it.each(EVENTS)('gives the same whole outfits (%s)', (occasion) => {
    const before = rankWhole(ctx(occasion));
    const after = rankWhole(ctx(occasion, {}));
    expect(after.size).toBe(before.size);
    expect(head(after, 300)).toEqual(head(before, 300));
  });
});

/** A preference only removes outfits: what is left keeps its order and score. */
function expectFiltered(
  chosen: RankRequest['chosen'],
  occasion: Occasion,
  prefs: Partial<Prefs>,
  keep: (o: ResolvedOutfit) => boolean,
) {
  const before = rankAll({ chosen, ctx: ctx(occasion) });
  const after = rankAll({ chosen, ctx: ctx(occasion, prefs) });
  const expected = all(before).filter((_, r) => keep(before.outfit(r)));
  expect(all(after)).toEqual(expected);
  return after;
}

describe('jacket', () => {
  it.each(EVENTS)('"No jacket" leaves exactly the outfits without one (%s)', (occasion) => {
    const chosen = SMALL[0] ?? {};
    const list = expectFiltered(chosen, occasion, { jacket: 'none' }, (o) => !o.layer);
    expect(list.size).toBeGreaterThan(0);
  });

  it.each(EVENTS)('"Jacket" leaves exactly the outfits with one (%s)', (occasion) => {
    const chosen = SMALL[0] ?? {};
    const list = expectFiltered(chosen, occasion, { jacket: 'jacket' }, (o) => !!o.layer);
    expect(list.size).toBeGreaterThan(0);
  });

  it('never overrides a jacket you are wearing, or wearing none', () => {
    const navy = { garmentId: 'sport-coat', colorId: 'navy' as const };
    const wearing = { ...SMALL[0], layer: navy };
    expect(all(rankAll({ chosen: wearing, ctx: ctx('smart-casual', { jacket: 'none' }) }))).toEqual(
      all(rankAll({ chosen: wearing, ctx: ctx('smart-casual') })),
    );
    const bare = { ...SMALL[0], layer: 'none' as const };
    expect(all(rankAll({ chosen: bare, ctx: ctx('smart-casual', { jacket: 'jacket' }) }))).toEqual(
      all(rankAll({ chosen: bare, ctx: ctx('smart-casual') })),
    );
  });

  it('applies to whole outfits', () => {
    const none = rankWhole(ctx('business-casual', { jacket: 'none' }));
    expect(none.size).toBeGreaterThan(0);
    for (let r = 0; r < Math.min(200, none.size); r++) expect(none.outfit(r).layer).toBeNull();
    const jacket = rankWhole(ctx('casual', { jacket: 'jacket' }));
    expect(jacket.size).toBeGreaterThan(0);
    for (let r = 0; r < Math.min(200, jacket.size); r++)
      expect(jacket.outfit(r).layer).not.toBeNull();
  });
});

describe('colours to avoid', () => {
  const AVOIDS: ShopperFamily[][] = [['green'], ['blue'], ['beige-brown', 'pink-red']];

  it.each(AVOIDS)('removes exactly the outfits that suggest an avoided colour (%s)', (...avoid) => {
    for (const chosen of SMALL) {
      expectFiltered(chosen, 'smart-casual', { avoid }, (o) =>
        suggested(o, chosen).every((p) => !avoid.includes(familyOf(p.color.id) ?? 'purple')),
      );
    }
  });

  it('never removes a piece you are wearing', () => {
    const chosen = SMALL[0] ?? {};
    const list = rankAll({ chosen, ctx: ctx('smart-casual', { avoid: ['blue', 'beige-brown'] }) });
    expect(list.size).toBeGreaterThan(0);
    expect(list.outfit(0).top.color.id).toBe('light-blue');
    expect(list.outfit(0).bottom.color.id).toBe('khaki');
  });

  it('applies to whole outfits, the seeds included', () => {
    for (const occasion of EVENTS) {
      const list = rankWhole(ctx(occasion, { avoid: ['blue'] }));
      expect(list.size).toBeGreaterThan(0);
      for (let r = 0; r < Math.min(200, list.size); r++) {
        const o = list.outfit(r);
        for (const s of ALL_SLOTS) {
          const p = o[s];
          if (p) expect(familyOf(p.color.id)).not.toBe('blue');
        }
      }
    }
  });

  it('applies to swap lists', () => {
    const request: RankRequest = {
      chosen: SMALL[0] ?? {},
      ctx: ctx('smart-casual', { avoid: ['green'] }),
    };
    const stage = rankAll(request).outfit(0);
    const list = swaps(request, stage, 'footwear');
    expect(list.size).toBeGreaterThan(0);
    for (let r = 0; r < list.size; r++) {
      expect(familyOf(list.outfit(r).footwear.color.id)).not.toBe('green');
    }
  });

  it('can leave nothing, without throwing', () => {
    const avoid = [
      'white-cream',
      'grey-black',
      'blue',
      'beige-brown',
      'green',
      'pink-red',
      'yellow-orange',
      'purple',
    ] as ShopperFamily[];
    expect(rankAll({ chosen: SMALL[0] ?? {}, ctx: ctx('smart-casual', { avoid }) }).size).toBe(0);
    expect(rankWhole(ctx('smart-casual', { avoid })).size).toBe(0);
  });
});

/** Does any outfit fit at all? Every outfit has a top, so try each top, pinned. */
const anyFits = (c: EvalContext): boolean =>
  slotCandidates('top', undefined).some(
    (p) => rankAll({ chosen: { top: { garmentId: p.garment.id } }, ctx: c }).size > 0,
  );

describe('whole outfits with strong preferences', () => {
  const HARD: [Occasion, Partial<Prefs>][] = [
    ['lounge', { jacket: 'none', avoid: ['beige-brown', 'white-cream', 'grey-black'] }],
    ['business-formal', { jacket: 'none', avoid: ['beige-brown', 'white-cream', 'grey-black'] }],
    ['casual', { avoid: ['white-cream', 'grey-black', 'blue'] }],
    ['business-formal', { avoid: ['grey-black', 'blue'] }],
    [
      'smart-casual',
      { jacket: 'jacket', avoid: ['white-cream', 'grey-black', 'blue', 'beige-brown'] },
    ],
  ];

  it.each(HARD)('are empty only when no outfit fits (%s, %o)', (occasion, prefs) => {
    const c = ctx(occasion, prefs);
    const list = rankWhole(c);
    expect(list.size > 0).toBe(anyFits(c));
    for (let r = 0; r < Math.min(100, list.size); r++) {
      const o = list.outfit(r);
      if (prefs.jacket === 'none') expect(o.layer).toBeNull();
      for (const s of ALL_SLOTS) {
        const p = o[s];
        if (p) expect(prefs.avoid ?? []).not.toContain(familyOf(p.color.id));
      }
    }
  });
});

describe('Nothing fits names the preference to release', () => {
  const EVERY: ShopperFamily[] = [
    'white-cream',
    'grey-black',
    'blue',
    'beige-brown',
    'green',
    'pink-red',
    'yellow-orange',
    'purple',
  ];

  it('for whole outfits: the one release that brings back the most outfits', () => {
    const c = ctx('smart-casual', { jacket: 'jacket', avoid: EVERY });
    expect(rankWhole(c).size).toBe(0);
    const why = whyEmptyWhole(c);
    expect(why?.pref).toBeTruthy();
    const { pref } = why ?? {};
    if (!pref) return;
    // Its count is what releasing it gives, and no other single release gives more.
    const released = (p: NonNullable<typeof pref>): Prefs =>
      p.what === 'jacket'
        ? { ...DEFAULT_PREFS, avoid: EVERY }
        : { ...DEFAULT_PREFS, jacket: 'jacket', avoid: EVERY.filter((f) => f !== p.family) };
    expect(rankWhole({ occasion: 'smart-casual', prefs: released(pref) }).size).toBe(pref.restores);
    for (const family of EVERY) {
      const other = rankWhole({
        occasion: 'smart-casual',
        prefs: { ...DEFAULT_PREFS, jacket: 'jacket', avoid: EVERY.filter((f) => f !== family) },
      });
      expect(other.size).toBeLessThanOrEqual(pref.restores);
    }
    expect(why).toEqual(whyEmptyWhole(c));
  });

  it('is null when whole outfits are found', () => {
    expect(whyEmptyWhole(ctx('casual', { avoid: ['green'] }))).toBeNull();
  });

  it('for chosen pieces too, beside the piece to release', () => {
    const chosen = SMALL[0] ?? {};
    const c = ctx('smart-casual', {
      avoid: EVERY.filter((f) => f !== 'blue' && f !== 'beige-brown'),
    });
    const request: RankRequest = { chosen, ctx: c };
    if (rankAll(request).size > 0) {
      // Blue and beige are left: there may be outfits; then nothing to explain.
      expect(whyEmpty(request)).toBeNull();
    }
    const none: RankRequest = { chosen, ctx: ctx('smart-casual', { avoid: EVERY }) };
    expect(rankAll(none).size).toBe(0);
    const why = whyEmpty(none);
    expect(why?.pref?.what).toBe('avoid');
    expect(why?.pref?.restores).toBeGreaterThan(0);
  });

  it('names no preference when the preferences are not the cause', () => {
    // Two accents worn: a gate empties the list whatever the preferences.
    const req: RankRequest = {
      chosen: {
        top: { garmentId: 'ocbd', colorId: 'coral' },
        bottom: { garmentId: 'chinos', colorId: 'burgundy' },
      },
      ctx: ctx('casual', { avoid: ['green'] }),
    };
    expect(rankAll(req).size).toBe(0);
    expect(whyEmpty(req)?.pref).toBeNull();
  });
});

describe('what the screen offers (D46)', () => {
  // Avoiding more only removes outfits, so every family offered, avoided at once, is the worst case.
  it.each(EVENTS.concat('lounge'))(
    'never runs out of whole outfits, whatever the jacket, with every offered family avoided (%s)',
    (occasion) => {
      for (const jacket of ['either', 'jacket', 'none'] as const) {
        const c = ctx(occasion, { jacket, avoid: AVOIDABLE });
        expect(rankWhole(c).size, jacket).toBeGreaterThan(0);
        expect(
          seedsFor(c).some((s) => s.pairIds.length > 0),
          jacket,
        ).toBe(true);
      }
    },
  );
});
