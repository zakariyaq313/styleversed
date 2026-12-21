import { describe, expect, it } from 'vitest';
import { GARMENTS } from '../data/garments';
import { EVENTS } from '../data/occasions';
import { checkOutfit } from './check';
import { GATES } from './gates';
import { atOdds } from './odds';
import { resolve, type OutfitIds, type PieceIds } from './resolve';
import type { EvalContext } from './rules';

const at = (event: string): EvalContext => {
  const occasion = EVENTS.find((e) => e.id === event)?.occasion;
  if (!occasion) throw new Error(event);
  return { occasion, event };
};
const SHORTS: OutfitIds = {
  layer: null,
  top: ['crew-tee', 'navy'],
  bottom: ['shorts', 'khaki'],
  footwear: ['derby', 'black'],
};

describe('what is wrong before any detail', () => {
  it('is nothing when the event and the pieces agree, whatever the details', () => {
    const board: OutfitIds = {
      layer: ['sport-coat', 'navy'],
      top: ['ocbd', 'light-blue'],
      bottom: ['chinos', 'olive'],
      footwear: ['derby', 'black'],
    };
    expect(checkOutfit(board, at('office')).issues).toHaveLength(1);
    expect(atOdds(board, at('office'))).toBeNull();
  });

  it('is the pieces the event rules out, and not what they break between them', () => {
    const odds = atOdds(SHORTS, at('client'));
    expect(odds?.faults).toMatchObject([
      { slot: 'top', kind: 'casual' },
      { slot: 'bottom', kind: 'casual' },
    ]);
    // The rest of the outfit stays, and nothing is left to say.
    expect(odds?.fix.outfit.footwear).toEqual(SHORTS.footwear);
    expect(odds?.fix.clean).toBe(true);
    // A wedding expects a jacket, so the change adds one.
    expect(atOdds(SHORTS, at('wedding'))?.fix.outfit.layer).not.toBeNull();
  });

  it('is a piece that is never worn there, though dressed-up enough', () => {
    const found = EVENTS.flatMap(({ id }) =>
      GARMENTS.filter((g) => g.slot === 'bottom').flatMap((g) => {
        const bottom: PieceIds = [g.id, g.colors[0] ?? 'navy'];
        const ids: OutfitIds = { ...SHORTS, top: ['polo', 'navy'], bottom };
        return atOdds(ids, at(id))?.faults.filter((f) => f.kind === 'out-of-place') ?? [];
      }),
    );
    expect(found.length).toBeGreaterThan(0);
  });

  it('is a clash once the event is happy', () => {
    const odds = atOdds(
      {
        ...SHORTS,
        top: ['ocbd', 'light-blue'],
        bottom: ['jeans', 'mid-wash'],
        footwear: ['oxford', 'black'],
      },
      at('none'),
    );
    expect(odds?.faults).toMatchObject([{ kind: 'clash', rule: 'veto:oxford-with-jeans' }]);
    expect(odds?.events).toEqual([]);
  });

  // Every gate is a big problem, and the change always settles all of them.
  it('covers every outfit we would never suggest, and its change always could be', () => {
    const by = (slot: string) => GARMENTS.filter((g) => g.slot === slot);
    const pick = (slot: string, n: number): PieceIds => {
      const all = by(slot);
      const g = all[n % all.length];
      if (!g) throw new Error(slot);
      return [g.id, g.colors[(n * 5) % g.colors.length] ?? 'navy'];
    };
    let seen = 0;
    for (let n = 0; n < 60; n++) {
      const layer = n % 3 === 0 ? null : pick('layer', n);
      const ids: OutfitIds = {
        layer,
        top: pick('top', n * 7 + 1),
        bottom: layer?.[0] === 'suit' ? null : pick('bottom', n * 3 + 2),
        footwear: pick('footwear', n * 11 + 3),
      };
      const event = EVENTS[(n * 5) % EVENTS.length]?.id ?? '';
      const ctx = at(event);
      const passes = (o: OutfitIds) => GATES.every((g) => g.evaluate(resolve(o), ctx).pass);
      const odds = atOdds(ids, ctx);
      if (!passes(ids)) expect(odds, JSON.stringify([ids, event])).not.toBeNull();
      if (!odds) continue;
      seen++;
      expect(odds.faults.length).toBeGreaterThan(0);
      expect(passes(odds.fix.outfit)).toBe(true);
      expect(atOdds(odds.fix.outfit, ctx)).toBeNull();
    }
    expect(seen).toBeGreaterThan(20);
  }, 30_000);
});
