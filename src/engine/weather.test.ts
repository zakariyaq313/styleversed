/** The weather leans the ranking and removes three garments (D42, D46, D61); the event still wins. */
import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/occasions';
import type { Weather } from '../data/weather';
import { checkOutfit } from './check';
import { rankAll } from './enumerate';
import { jacketRange } from './events';
import { garmentPieces } from './metrics';
import { DEFAULT_PREFS, type Prefs } from './prefs';
import { resolve, type OutfitIds, type ResolvedOutfit } from './resolve';
import { hasTag, type EvalContext } from './rules';
import { scoreOutfit } from './score';
import { createService } from './service';

const at = (event: string, prefs: Partial<Prefs>, time?: 'day' | 'evening'): EvalContext => {
  const def = EVENTS.find((e) => e.id === event);
  if (!def) throw new Error(`No event ${event}`);
  return {
    occasion: def.occasion,
    event,
    ...(time ? { time } : {}),
    prefs: { ...DEFAULT_PREFS, ...prefs },
  };
};
const cache = new Map<string, ResolvedOutfit[]>();
function shown(event: string, prefs: Partial<Prefs>, time?: 'day' | 'evening'): ResolvedOutfit[] {
  const key = JSON.stringify([event, prefs, time]);
  const hit = cache.get(key);
  if (hit) return hit;
  const ask = { path: 'whole', ctx: at(event, prefs, time) } as const;
  const reply = createService().handle({ id: 1, kind: 'results', ask });
  if (reply.kind !== 'results') throw new Error(reply.kind);
  const outfits = reply.picks.map((p) => resolve(p.ids));
  cache.set(key, outfits);
  return outfits;
}
function top(event: string, weather: Weather, time?: 'day' | 'evening'): ResolvedOutfit {
  const [first] = shown(event, { weather }, time);
  if (!first) throw new Error(`Nothing for ${event}`);
  return first;
}
const ids = (o: ResolvedOutfit): string[] => garmentPieces(o).map((p) => p.garment.id);
const tailored = (o: ResolvedOutfit): boolean => !!o.layer && hasTag(o.layer, 'tailored-jacket');
const WEATHERS: Weather[] = ['hot', 'mild', 'cold', 'rainy'];
const BARE = ['friends', 'family', 'weekend', 'creative'];

describe('what is never suggested', () => {
  it.each(EVENTS)('$id: shorts and linen in the cold, an overcoat in the heat', ({ id }) => {
    for (const o of shown(id, { weather: 'cold' }))
      for (const g of ids(o)) expect(['shorts', 'linen-trousers']).not.toContain(g);
    for (const o of shown(id, { weather: 'hot' })) expect(ids(o)).not.toContain('overcoat');
  });

  it('but a piece the visitor wears stays, with the reason', () => {
    const chosen = { bottom: { garmentId: 'shorts', colorId: 'navy' as const } };
    const list = rankAll({ chosen, ctx: at('weekend', { weather: 'cold' }) });
    expect(list.size).toBeGreaterThan(0);
    expect(list.outfit(0).bottom.garment.id).toBe('shorts');
  });

  it('and Check says why, with a swap', () => {
    const outfit: OutfitIds = {
      layer: null,
      top: ['crew-tee', 'optic-white'],
      bottom: ['shorts', 'navy'],
      footwear: ['leather-sneaker', 'optic-white'],
    };
    const { issues, fixes } = checkOutfit(outfit, at('weekend', { weather: 'cold' }));
    const issue = issues.find((i) => i.ruleId === 'weather-out-of-season');
    expect(issue?.note).toBe('Shorts are too light for cold weather.');
    expect(fixes.some((f) => f.resolves.includes('weather-out-of-season'))).toBe(true);
  });
});

describe('the event still wins', () => {
  it.each(WEATHERS)('%s: an interview takes a dark suit, a wedding a suit', (weather) => {
    const o = top('interview', weather);
    expect(o.layer?.garment.id).toBe('suit');
    expect(['navy', 'charcoal']).toContain(o.layer?.color.id);
    expect(['optic-white', 'light-blue']).toContain(o.top.color.id);
    expect(top('wedding', weather).layer?.garment.id).toBe('suit');
    expect(tailored(top('client', weather))).toBe(true);
    expect(tailored(top('party', weather))).toBe(true);
  });

  it.each(WEATHERS)('%s: a layer for a journey, none at home', (weather) => {
    expect(top('travel', weather).layer).not.toBeNull();
    expect(top('home', weather).layer).toBeNull();
  });

  it.each(EVENTS)('$id: no more tailored jackets than the event shows', ({ id }) => {
    for (const weather of WEATHERS) {
      const most = jacketRange(at(id, { weather }))?.[1] ?? 6;
      expect(shown(id, { weather }).filter(tailored).length, weather).toBeLessThanOrEqual(most);
    }
  });

  it('takes no notice of rain at home', () => {
    const keys = (weather: Weather) => shown('home', { weather }).map((o) => o.key);
    expect(keys('rainy')).toEqual(keys('any'));
  });
});

describe('a hot day', () => {
  it('leads without a jacket, a sweater or jeans, off duty and at the office', () => {
    for (const event of [...BARE, 'office', 'dinner']) {
      const o = top(event, 'hot');
      expect(o.layer, event).toBeNull();
      expect(ids(o), event).not.toContain('crew-knit');
      expect(ids(o), event).not.toContain('jeans');
    }
  });

  it('shows shorts among the first six at a weekend', () => {
    expect(shown('weekend', { weather: 'hot' }).some((o) => ids(o).includes('shorts'))).toBe(true);
  });

  it('gives a wedding its daytime colours, unless it is in the evening', () => {
    expect(top('wedding', 'hot').key).toBe(top('wedding', 'any', 'day').key);
    expect(top('wedding', 'hot', 'evening').key).toBe(top('wedding', 'any', 'evening').key);
  });
});

describe('a cold day', () => {
  it('leads with a sweater or a layer wherever no tailored jacket is expected', () => {
    for (const event of [...BARE, 'office', 'dinner', 'travel']) {
      const o = top(event, 'cold');
      expect(o.layer !== null || /crew-knit|sweatshirt/.test(o.top.garment.id), event).toBe(true);
    }
  });

  it('shows an overcoat among the first six where the event is out of the house', () => {
    for (const event of ['friends', 'family', 'weekend', 'office', 'dinner'])
      expect(
        shown(event, { weather: 'cold' }).some((o) => ids(o).includes('overcoat')),
        event,
      ).toBe(true);
  });

  it('puts boots before canvas and white sneakers among friends', () => {
    expect(top('friends', 'cold').footwear.garment.id).toMatch(/chelsea|chukka/);
  });

  it('adds the overcoat to the Classic and Minimal looks, and only then', () => {
    for (const look of ['classic', 'minimal'] as const) {
      const worn = (weather: Weather) =>
        shown('family', { look, weather }).some((o) => ids(o).includes('overcoat'));
      expect(worn('cold'), look).toBe(true);
      expect(worn('any'), look).toBe(false);
    }
  });

  it('gives the family gathering its darker palette, and a hot one its lighter', () => {
    const dark = [
      'navy',
      'charcoal',
      'mid-grey',
      'chocolate',
      'tobacco',
      'camel',
      'olive',
      'forest',
      'burgundy',
      'rust',
    ];
    expect(dark).toContain(top('family', 'cold').top.color.id);
    expect(dark).not.toContain(top('family', 'hot').top.color.id);
  });
});

describe('classic pairs', () => {
  it('don’t let grey jeans lead every casual outfit in the cold', () => {
    for (const event of ['friends', 'weekend', 'creative']) {
      const grey = shown(event, { weather: 'cold' }).filter(
        (o) => o.bottom.garment.id === 'jeans' && /grey|charcoal/.test(o.bottom.color.id),
      );
      expect(grey.length, event).toBeLessThanOrEqual(2);
    }
  });
});

describe('rain', () => {
  it('keeps suede, canvas and leather soles off the first outfit, off duty', () => {
    for (const event of [...BARE, 'travel', 'dinner', 'office'])
      expect(['chelsea-boot', 'leather-sneaker'], event).toContain(
        top(event, 'rainy').footwear.garment.id,
      );
  });

  it('says the sources disagree about suede, and gives leather soles their own reason', () => {
    const note = (shoe: [string, string], rule: string) =>
      scoreOutfit(
        resolve({
          layer: null,
          top: ['ocbd', 'light-blue'],
          bottom: ['chinos', 'khaki'],
          footwear: shoe,
        }),
        at('office', { weather: 'rainy' }),
      ).terms.find((t) => t.ruleId === rule);
    expect(note(['suede-loafer', 'tobacco'], 'weather-suede')?.note).toMatch(/disagree/);
    expect(note(['suede-loafer', 'tobacco'], 'weather-suede')?.score).toBe(-1);
    expect(note(['penny-loafer', 'espresso'], 'weather-soles')?.note).toMatch(/^Leather soles/);
    expect(note(['chelsea-boot', 'espresso'], 'weather-soles')).toBeUndefined();
  });
});
