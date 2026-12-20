/** The look and the colour approach lean the ranking (D60), and the event wins a conflict. */
import { describe, expect, it } from 'vitest';
import { EARTHY, LOOKS, type ColourApproach, type Look } from '../data/looks';
import { EVENTS } from '../data/occasions';
import { rankAll } from './enumerate';
import { jacketRange } from './events';
import { garmentPieces } from './metrics';
import { DEFAULT_PREFS, type Prefs } from './prefs';
import { resolve, type Piece, type ResolvedOutfit } from './resolve';
import { hasRole, hasTag, type EvalContext } from './rules';
import { scoreOutfit } from './score';
import { createService } from './service';
import { rankWhole } from './whole';

const at = (event: string, prefs: Partial<Prefs>): EvalContext => {
  const def = EVENTS.find((e) => e.id === event);
  if (!def) throw new Error(`No event ${event}`);
  return { occasion: def.occasion, event, prefs: { ...DEFAULT_PREFS, ...prefs } };
};
const cache = new Map<string, ResolvedOutfit[]>();
/** The outfits shown first for an event, as the app asks for them. */
function shown(event: string, prefs: Partial<Prefs>): ResolvedOutfit[] {
  const key = JSON.stringify([event, prefs]);
  const hit = cache.get(key);
  if (hit) return hit;
  const ask = { path: 'whole', ctx: at(event, prefs) } as const;
  const reply = createService().handle({ id: 1, kind: 'results', ask });
  if (reply.kind !== 'results') throw new Error(reply.kind);
  const outfits = reply.picks.map((p) => resolve(p.ids));
  cache.set(key, outfits);
  return outfits;
}
function top(event: string, prefs: Partial<Prefs>): ResolvedOutfit {
  const [first] = shown(event, prefs);
  if (!first) throw new Error(`Nothing for ${event}`);
  return first;
}

const looks = Object.keys(LOOKS) as Exclude<Look, 'any'>[];
const approaches: ColourApproach[] = ['neutrals', 'earthy', 'pop'];
const answers: Partial<Prefs>[] = [
  ...looks.map((look) => ({ look })),
  ...approaches.map((colour) => ({ colour })),
];
const tailored = (o: ResolvedOutfit): boolean => !!o.layer && hasTag(o.layer, 'tailored-jacket');
const clothing = (o: ResolvedOutfit): Piece[] =>
  garmentPieces(o).filter((p) => p.slot !== 'footwear');
const accents = (o: ResolvedOutfit): Piece[] => clothing(o).filter((p) => hasRole(p, 'accent'));
const ids = (o: ResolvedOutfit): string[] => garmentPieces(o).map((p) => p.garment.id);

describe.each(answers)('the event wins over %o', (prefs) => {
  it('at an interview: a navy or charcoal suit, a white or light blue shirt, no accent', () => {
    const o = top('interview', prefs);
    expect(o.layer?.garment.id).toBe('suit');
    expect(['navy', 'charcoal']).toContain(o.layer?.color.id);
    expect(o.top.garment.id).toBe('dress-shirt');
    expect(['optic-white', 'light-blue']).toContain(o.top.color.id);
    for (const pick of shown('interview', prefs)) expect(accents(pick)).toEqual([]);
  });

  it('with a client, at a wedding and at a party: a tailored jacket', () => {
    expect(tailored(top('client', prefs))).toBe(true);
    expect(accents(top('client', prefs)).some((p) => p.slot === 'layer')).toBe(false);
    expect(top('wedding', prefs).layer?.garment.id).toBe('suit');
    expect(tailored(top('party', prefs))).toBe(true);
  });

  it('off duty: no tailored jacket, a layer when travelling, joggers or shorts at home', () => {
    expect(tailored(top('friends', prefs))).toBe(false);
    expect(tailored(top('weekend', prefs))).toBe(false);
    expect(top('travel', prefs).layer).not.toBeNull();
    expect(top('home', prefs).layer).toBeNull();
    expect(['sweatpants', 'shorts']).toContain(top('home', prefs).bottom.garment.id);
  });

  it('on how many tailored jackets are shown at most', () => {
    for (const { id } of EVENTS) {
      const most = jacketRange(at(id, prefs))?.[1] ?? 6;
      expect(shown(id, prefs).filter(tailored).length, id).toBeLessThanOrEqual(most);
    }
  });
});

describe('a look shows', () => {
  const FREE = ['office', 'creative', 'dinner', 'friends', 'family', 'weekend', 'travel'];

  it('in the first outfit: nothing it avoids, where the event leaves room', () => {
    for (const look of looks) {
      for (const event of FREE) {
        const o = top(event, { look });
        const avoided = ids(o).filter((id) => LOOKS[look].avoids.includes(id));
        expect(avoided, `${look}, ${event}`).toEqual([]);
        const colours = clothing(o).map((p) => p.color.id);
        const off = colours.filter((c) => LOOKS[look].avoidsColours.some((x) => x === c));
        expect(off, `${look}, ${event}`).toEqual([]);
      }
    }
  });

  it('Classic: a collar or sweater with leather shoes, among friends and at a family gathering', () => {
    for (const event of ['friends', 'family']) {
      const o = top(event, { look: 'classic' });
      expect(['ocbd', 'dress-shirt', 'crew-knit']).toContain(o.top.garment.id);
      expect(o.footwear.garment.id).not.toMatch(/sneaker/);
    }
  });

  it('Rugged: boots in all six among friends, with blue denim first', () => {
    const picks = shown('friends', { look: 'rugged' });
    for (const o of picks)
      expect(['chukka', 'chelsea-boot', 'suede-chelsea']).toContain(o.footwear.garment.id);
    const blue = ['indigo-rinse', 'dark-wash', 'mid-wash'];
    expect(blue).toContain(picks[0]?.bottom.color.id);
    expect(blue).toContain(top('weekend', { look: 'rugged' }).bottom.color.id);
  });

  it('Rugged: boots first at a dinner, with jeans further down the list', () => {
    const prefs = { look: 'rugged' } as const;
    expect(top('dinner', prefs).footwear.garment.id).toMatch(/chukka|chelsea/);
    const list = rankWhole(at('dinner', prefs));
    const bottoms = Array.from({ length: 2000 }, (_, r) => list.outfit(r).bottom.garment.id);
    expect(bottoms).toContain('jeans');
  });

  it('Minimal: only its palette at a weekend', () => {
    for (const p of clothing(top('weekend', { look: 'minimal' })))
      expect(LOOKS.minimal.colours).toContain(p.color.id);
  });

  it('Relaxed: sneakers and no tailored jacket, even at the office', () => {
    const picks = shown('office', { look: 'relaxed' });
    expect(picks[0]?.footwear.garment.id).toMatch(/sneaker/);
    expect(picks[0]?.layer).toBeNull();
  });
});

describe('a colour approach shows', () => {
  it('Neutrals: neutral clothing only, first at every event', () => {
    for (const { id } of EVENTS) {
      const off = clothing(top(id, { colour: 'neutrals' })).filter((p) => !hasRole(p, 'neutral'));
      expect(
        off.map((p) => p.color.id),
        id,
      ).toEqual([]);
    }
  });

  it('Earthy: at least two earthy pieces, where no tailored jacket is expected', () => {
    for (const event of [
      'office',
      'creative',
      'dinner',
      'friends',
      'family',
      'weekend',
      'travel',
      'home',
    ]) {
      const earthy = garmentPieces(top(event, { colour: 'earthy' })).filter((p) =>
        EARTHY.some((id) => id === p.color.id),
      );
      expect(earthy.length, event).toBeGreaterThanOrEqual(2);
    }
  });

  it('Pop: exactly one accent, never a tailored jacket', () => {
    for (const event of [
      'office',
      'creative',
      'party',
      'dinner',
      'friends',
      'family',
      'weekend',
      'travel',
      'home',
    ]) {
      const found = accents(top(event, { colour: 'pop' }));
      expect(found.length, event).toBe(1);
      expect(
        found.some((p) => hasTag(p, 'tailored-jacket')),
        event,
      ).toBe(false);
    }
  });
});

describe('the two only lean', () => {
  it('and give nothing for going without a jacket where the event expects one', () => {
    const o = resolve({
      layer: null,
      top: ['dress-shirt', 'light-blue'],
      bottom: ['wool-trousers', 'mid-grey'],
      footwear: ['oxford', 'black'],
    });
    for (const prefs of answers)
      for (const event of ['client', 'interview', 'party']) {
        const { terms } = scoreOutfit(o, at(event, prefs));
        expect(terms.filter((t) => t.ruleId === 'look-no-jacket')).toEqual([]);
      }
  });

  it('and never remove an outfit', () => {
    const chosen = { top: { garmentId: 'ocbd', colorId: 'light-blue' as const } };
    const size = (prefs: Partial<Prefs>) => rankAll({ chosen, ctx: at('office', prefs) }).size;
    const all = size({});
    for (const prefs of answers) expect(size(prefs), JSON.stringify(prefs)).toBe(all);
  });

  it('say nothing in the reasons', () => {
    const o = top('friends', { look: 'rugged', colour: 'earthy' });
    const terms = scoreOutfit(o, at('friends', { look: 'rugged', colour: 'earthy' })).terms;
    const ours = terms.filter((t) =>
      ['look', 'colour-approach', 'look-no-jacket'].includes(t.ruleId),
    );
    expect(ours.length).toBeGreaterThan(0);
    for (const t of ours) expect(t.note ?? '').toBe('');
  });

  it('can be answered together', () => {
    const o = top('friends', { look: 'rugged', colour: 'earthy' });
    expect(o.footwear.garment.id).not.toMatch(/sneaker/);
    expect(clothing(o).some((p) => EARTHY.some((id) => id === p.color.id))).toBe(true);
  });
});
