/**
 * What each event leans towards (D41), and the ranking tests that pin it down: the numbered ones
 * are the report's (styling-rules.md, "Ranking tests", E1–E12).
 */
import { describe, expect, it } from 'vitest';
import { JACKETS_SHOWN, LEAN_EVENTS, leanAt } from '../data/eventLeans';
import { GARMENTS } from '../data/garments';
import { EVENT_BY_ID } from '../data/occasions';
import { checkOutfit } from './check';
import { rankAll, type RankRequest } from './enumerate';
import { explain } from './explain';
import { garmentPieces } from './metrics';
import { DEFAULT_PREFS, type Prefs } from './prefs';
import { resolve, type OutfitIds, type ResolvedOutfit } from './resolve';
import { hasTag, type EvalContext } from './rules';
import { canonPairs, scoreOutfit } from './score';
import { createService } from './service';
import { rankWhole } from './whole';

const at = (event: string, prefs?: Partial<Prefs>): EvalContext => {
  const occasion = EVENT_BY_ID.get(event)?.occasion;
  if (!occasion) throw new Error(`No event ${event}`);
  return { occasion, event, ...(prefs ? { prefs: { ...DEFAULT_PREFS, ...prefs } } : {}) };
};

/** The six outfits shown first for an event, as the app asks for them. */
function shownAt(ctx: EvalContext): ResolvedOutfit[] {
  const reply = createService().handle({ id: 1, kind: 'results', ask: { path: 'whole', ctx } });
  if (reply.kind !== 'results') throw new Error(reply.kind);
  return reply.picks.map((p) => resolve(p.ids));
}
const SHOWN = new Map(LEAN_EVENTS.map((e) => [e as string, shownAt(at(e))]));
const shown = (event: string): ResolvedOutfit[] => SHOWN.get(event) ?? [];
const top = (event: string): ResolvedOutfit => {
  const [first] = shown(event);
  if (!first) throw new Error(`Nothing for ${event}`);
  return first;
};

const tailored = (o: ResolvedOutfit): boolean => !!o.layer && hasTag(o.layer, 'tailored-jacket');
const suit = (o: ResolvedOutfit): boolean => o.layer?.garment.id === 'suit';
const navyBlazer = (o: ResolvedOutfit): boolean =>
  tailored(o) && !suit(o) && o.layer?.color.id === 'navy';

describe('the report’s ranking tests', () => {
  it('E1 · meeting friends leads without a tailored jacket', () => {
    expect(tailored(top('friends'))).toBe(false);
  });

  it('E2 · a weekend out leads without a tailored jacket or a formal shirt', () => {
    expect(tailored(top('weekend'))).toBe(false);
    expect(top('weekend').top.garment.id).not.toBe('dress-shirt');
  });

  it('E3 · a relaxed workplace leads without a tailored jacket, and shows no suit', () => {
    expect(tailored(top('creative'))).toBe(false);
    expect(shown('creative').some(suit)).toBe(false);
  });

  it('E4 · an interview leads with the safest suit', () => {
    const o = top('interview');
    expect(suit(o)).toBe(true);
    expect(['navy', 'charcoal']).toContain(o.layer?.color.id);
    expect(o.top.garment.id).toBe('dress-shirt');
    expect(['optic-white', 'light-blue']).toContain(o.top.color.id);
    expect(['oxford', 'derby']).toContain(o.footwear.garment.id);
    expect(['black', 'chocolate', 'espresso']).toContain(o.footwear.color.id);
  });

  it('E5 · a client meeting leads with a tailored jacket', () => {
    expect(tailored(top('client'))).toBe(true);
  });

  it('E7 · a wedding never shows a white, cream or ecru jacket', () => {
    for (const o of shown('wedding')) {
      expect(['optic-white', 'cream', 'ecru']).not.toContain(o.layer?.color.id);
    }
  });

  it('E8 · a travel day leads with a layer', () => {
    expect(top('travel').layer).not.toBeNull();
  });

  it('E9 · at home leads with joggers or shorts, and no jacket', () => {
    expect(['sweatpants', 'shorts']).toContain(top('home').bottom.garment.id);
    expect(top('home').layer).toBeNull();
  });

  it('E10 · dinner out leads with a casual shirt or a sweater', () => {
    expect(['ocbd', 'crew-knit']).toContain(top('dinner').top.garment.id);
  });

  it('E11 · a family gathering leads with a collar or a sweater, and leather or suede shoes', () => {
    expect(['polo', 'ocbd', 'crew-knit']).toContain(top('family').top.garment.id);
    const { tags } = top('family').footwear.garment;
    expect(tags.some((t) => t === 'smooth-leather' || t === 'suede')).toBe(true);
  });

  it('E12 · the everyday office shows a navy blazer and an outfit without a jacket', () => {
    expect(shown('office').some(navyBlazer)).toBe(true);
    expect(shown('office').some((o) => !o.layer)).toBe(true);
  });
});

describe('the first six', () => {
  it.each(LEAN_EVENTS)('%s: as many tailored jackets as the event asks for', (event) => {
    const [least, most] = JACKETS_SHOWN[event] ?? [0, 0];
    expect(shown(event)).toHaveLength(6);
    const n = shown(event).filter(tailored).length;
    expect(n).toBeGreaterThanOrEqual(least);
    expect(n).toBeLessThanOrEqual(most);
  });

  it('the event’s own clothes lead: no piece of the top pick leans out', () => {
    for (const event of LEAN_EVENTS) {
      for (const p of garmentPieces(top(event))) {
        expect(['leads', 'in', 'neutral'], `${event}: ${p.garment.id}`).toContain(
          leanAt(p.garment.id, event),
        );
      }
    }
  });

  it('two events on one level no longer share their top pick', () => {
    const key = (e: string) => top(e).key;
    expect(key('dinner')).not.toBe(key('creative'));
    expect(key('family')).not.toBe(key('weekend'));
    expect(key('office')).not.toBe(key('party'));
    expect(key('interview')).not.toBe(key('client'));
  });

  it('leads without a tailored jacket wherever the event isn’t one for it', () => {
    for (const event of ['creative', 'friends', 'family', 'weekend', 'travel', 'home']) {
      expect(tailored(top(event)), event).toBe(false);
    }
  });

  it('mixes outfits with and without a jacket where the event welcomes both (D40)', () => {
    for (const event of ['office', 'creative', 'party', 'dinner', 'friends', 'family', 'weekend']) {
      const layered = shown(event).filter((o) => o.layer).length;
      expect(layered, event).toBeGreaterThanOrEqual(2);
      expect(layered, event).toBeLessThanOrEqual(4);
    }
    expect(shown('home').some((o) => o.layer)).toBe(false);
  });

  it('never shows one trouser colour more than twice without a jacket', () => {
    for (const event of LEAN_EVENTS) {
      const colours = shown(event)
        .filter((o) => !o.layer)
        .map((o) => o.bottom.color.id);
      for (const c of colours) {
        expect(colours.filter((x) => x === c).length, `${event}: ${c}`).toBeLessThanOrEqual(2);
      }
    }
  });

  it('a jacket preference wins over the event’s share', () => {
    expect(shownAt(at('friends', { jacket: 'jacket' })).every((o) => o.layer)).toBe(true);
    expect(shownAt(at('wedding', { jacket: 'none' })).every((o) => !o.layer)).toBe(true);
    expect(shownAt(at('wedding', { jacket: 'none' }))).toHaveLength(6);
  });
});

describe('garments that are never right for the event', () => {
  const SNEAKERS: RankRequest['chosen'] = {
    footwear: { garmentId: 'leather-sneaker', colorId: 'optic-white' },
  };

  it('are never suggested, in whole outfits or around a piece', () => {
    for (const event of LEAN_EVENTS) {
      const never = GARMENTS.map((g) => g.id).filter((id) => leanAt(id, event) === 'never');
      const whole = rankWhole(at(event));
      const around = rankAll({
        chosen: {
          top: { garmentId: event === 'home' ? 'crew-tee' : 'ocbd', colorId: 'optic-white' },
        },
        ctx: at(event),
      });
      for (const list of [whole, around]) {
        // The whole-outfit list is merged rank by rank, so only its head is cheap to read.
        for (let r = 0; r < Math.min(list.size, 600); r += 3) {
          const o = list.outfit(r);
          for (const p of garmentPieces(o)) expect(never, event).not.toContain(p.garment.id);
          if (event === 'wedding') expect(o.layer).not.toBeNull();
        }
      }
    }
  });

  it('are kept when the visitor chose them', () => {
    const list = rankAll({
      chosen: { ...SNEAKERS, top: { garmentId: 'dress-shirt', colorId: 'light-blue' } },
      ctx: at('weekend'),
    });
    expect(list.size).toBeGreaterThan(0);
    expect(list.outfit(0).top.garment.id).toBe('dress-shirt');
    // Wearing no jacket to a wedding is a choice too.
    const bare = rankAll({
      chosen: { layer: 'none', top: { garmentId: 'dress-shirt', colorId: 'optic-white' } },
      ctx: at('wedding'),
    });
    expect(bare.size).toBeGreaterThan(0);
  });
});

describe('classic pairs count only where their garments belong', () => {
  const BLAZER: OutfitIds = {
    layer: ['sport-coat', 'navy'],
    top: ['ocbd', 'optic-white'],
    bottom: ['wool-trousers', 'mid-grey'],
    footwear: ['derby', 'espresso'],
  };
  const pairs = (ctx: EvalContext) => canonPairs(resolve(BLAZER), ctx);

  it('holds them all at the office and without an event', () => {
    const all = [
      'navy-jacket-with-grey-trousers',
      'white-shirt-with-navy-or-grey-tailoring',
      'grey-with-brown-shoes',
    ];
    expect(pairs(at('office'))).toEqual(all);
    expect(pairs(at('none'))).toEqual(all);
    expect(pairs({ occasion: 'any' })).toEqual(all);
  });

  it('holds none meeting friends, where the blazer and the formal trousers lean out', () => {
    expect(pairs(at('friends'))).toEqual([]);
  });

  it('keeps a pair whose own garments belong, whatever else is worn', () => {
    const jeans: OutfitIds = {
      layer: ['sport-coat', 'olive'],
      top: ['crew-tee', 'optic-white'],
      bottom: ['jeans', 'indigo-rinse'],
      footwear: ['leather-sneaker', 'optic-white'],
    };
    expect(canonPairs(resolve(jeans), at('friends'))).toEqual([
      'dark-jeans-with-loafers-or-white-sneakers',
    ]);
  });
});

describe('what the visitor reads', () => {
  const ids: OutfitIds = {
    layer: null,
    top: ['dress-shirt', 'light-blue'],
    bottom: ['chinos', 'khaki'],
    footwear: ['suede-loafer', 'tobacco'],
  };
  const eventIssues = (outfit: OutfitIds, event: string) =>
    checkOutfit(outfit, at(event)).issues.filter((i) => i.ruleId.startsWith('event-'));

  it('Check says so when a piece is never right there', () => {
    expect(eventIssues(ids, 'weekend').map((i) => i.note)).toEqual([
      'A formal shirt looks out of place for a weekend out.',
    ]);
    const bare: OutfitIds = { ...ids, bottom: ['wool-trousers', 'navy'] };
    expect(eventIssues(bare, 'wedding').map((i) => i.note)).toEqual([
      'Going without a jacket looks out of place as a wedding guest.',
    ]);
  });

  it('and offers the nearest garment that is right there', () => {
    const runners: OutfitIds = {
      layer: null,
      top: ['crew-tee', 'ecru'],
      bottom: ['jeans', 'indigo-rinse'],
      footwear: ['running-sneaker', 'optic-white'],
    };
    const { fixes } = checkOutfit(runners, at('friends'));
    expect(fixes.map((f) => f.resolves)).toEqual([['event-out-of-place']]);
    const fixed = fixes[0]?.outfit ?? runners;
    expect(leanAt(fixed.footwear[0], 'friends')).not.toBe('never');
    expect(eventIssues(fixed, 'friends')).toEqual([]);
  });

  it('but a mild lean only ranks: it is never held against an outfit', () => {
    expect(leanAt('dress-shirt', 'family')).toBe('out');
    expect(eventIssues(ids, 'family')).toEqual([]);
  });

  it('and is never given as the evidence for a pick', () => {
    for (const event of LEAN_EVENTS) {
      const scored = scoreOutfit(top(event), at(event));
      const lean = scored.terms.find((t) => t.ruleId === 'event-lean');
      expect(lean?.score, event).toBeGreaterThan(0);
      expect(lean?.note).toBeUndefined();
      expect(explain(scored, at(event)).note).not.toBe('');
    }
  });
});

describe('no particular event', () => {
  it('ranks exactly as it did before events had leans', () => {
    const chosen: RankRequest['chosen'] = {
      top: { garmentId: 'ocbd', colorId: 'light-blue' },
      bottom: { garmentId: 'chinos', colorId: 'khaki' },
    };
    const plain = rankAll({ chosen, ctx: { occasion: 'any' } });
    const none = rankAll({ chosen, ctx: at('none') });
    expect(none.size).toBe(plain.size);
    for (let r = 0; r < plain.size; r++) {
      expect(none.outfit(r).key).toBe(plain.outfit(r).key);
      expect(none.score(r)).toBe(plain.score(r));
    }
  });
});
