import { describe, expect, it } from 'vitest';
import { FIGURE_ASSETS } from './assets';
import { figurePlan, isTucked, showsBelow, TORSO_COLUMNS } from './plan';

const plan = (layer: string | null, top: string, bottom: string) =>
  figurePlan({ layer, top, bottom, footwear: 'derby' });
const entry = (id: string) => {
  const e = FIGURE_ASSETS.assets[id];
  if (!e) throw new Error(id);
  return e;
};

describe('tucking (D35)', () => {
  it('always tucks the formal shirt, even into joggers and shorts', () => {
    for (const bottom of ['wool-trousers', 'chinos', 'jeans', 'sweatpants', 'shorts']) {
      expect(isTucked('dress-shirt', bottom, null)).toBe(true);
    }
  });

  it('tucks the casual shirt into tailored trousers and leaves it out over jeans, joggers and shorts', () => {
    for (const bottom of ['chinos', 'wool-trousers', 'suit-trousers', 'linen-trousers']) {
      expect(plan(null, 'ocbd', bottom)).toMatchObject({ top: 'ocbd', tucked: true });
    }
    for (const bottom of ['jeans', 'sweatpants', 'shorts']) {
      expect(plan(null, 'ocbd', bottom)).toMatchObject({ top: 'ocbd-untucked', tucked: false });
    }
  });

  it('tucks the casual shirt under a hip-length jacket, whatever the trousers', () => {
    for (const layer of ['sport-coat', 'unstructured-blazer', 'chore-jacket', 'overcoat']) {
      expect(plan(layer, 'ocbd', 'jeans')).toMatchObject({ top: 'ocbd', tucked: true });
    }
    expect(plan('denim-jacket', 'ocbd', 'jeans')).toMatchObject({
      top: 'ocbd-untucked',
      tucked: false,
    });
  });

  it('never tucks T-shirts, polos, sweatshirts or sweaters', () => {
    for (const top of ['crew-tee', 'polo', 'sweatshirt', 'crew-knit']) {
      for (const bottom of ['chinos', 'wool-trousers', 'jeans'])
        expect(isTucked(top, bottom, 'sport-coat')).toBe(false);
    }
  });
});

describe('the suit', () => {
  it('is drawn as its jacket and its trousers, a shirt tucked in', () => {
    expect(
      figurePlan({ layer: 'suit', top: 'dress-shirt', bottom: 'suit', footwear: 'oxford' }),
    ).toEqual({
      layer: 'suit-jacket',
      top: 'dress-shirt',
      bottom: 'suit-trousers',
      footwear: 'oxford',
      tucked: true,
      shortLayer: false,
    });
  });
});

describe('tops under jackets (D36)', () => {
  it('uses the shorter T-shirt and polo under the blazers, the suit jacket and the chore jacket', () => {
    for (const layer of ['sport-coat', 'unstructured-blazer', 'suit', 'chore-jacket']) {
      expect(figurePlan({ layer, top: 'crew-tee', bottom: 'jeans', footwear: 'derby' }).top).toBe(
        'crew-tee-shorter',
      );
      expect(figurePlan({ layer, top: 'polo', bottom: 'jeans', footwear: 'derby' }).top).toBe(
        'polo-shorter',
      );
    }
  });

  it('keeps the full length under the overcoat, the short jackets and no jacket', () => {
    for (const layer of ['overcoat', 'denim-jacket', 'bomber', null]) {
      expect(plan(layer, 'crew-tee', 'jeans').top).toBe('crew-tee');
      expect(plan(layer, 'polo', 'jeans').top).toBe('polo');
    }
  });

  it('marks only the denim jacket and the bomber as short', () => {
    for (const layer of ['denim-jacket', 'bomber'])
      expect(plan(layer, 'crew-tee', 'jeans').shortLayer).toBe(true);
    for (const layer of ['sport-coat', 'unstructured-blazer', 'chore-jacket', 'overcoat', null]) {
      expect(plan(layer, 'crew-tee', 'jeans').shortLayer).toBe(false);
    }
  });
});

describe('below a short jacket (D37)', () => {
  const torso = TORSO_COLUMNS.filter(Boolean).length;
  const shown = (top: string, layer: string) => showsBelow(entry(top), entry(layer));
  const count = (xs: boolean[]) => xs.filter(Boolean).length;

  it('shows a T-shirt, a polo and an untucked shirt across the whole torso', () => {
    for (const layer of ['denim-jacket', 'bomber']) {
      for (const top of ['crew-tee', 'polo', 'ocbd-untucked'])
        expect(count(shown(top, layer))).toBe(torso);
    }
  });

  it('shows the rib of a knit below the denim jacket, which ends clearly above it', () => {
    for (const top of ['crew-knit', 'sweatshirt'])
      expect(count(shown(top, 'denim-jacket'))).toBe(torso);
  });

  it('hides a knit at the sides of the bomber, where it would only peek out as a line, but not in the opening', () => {
    const opening = entry('bomber').opening ?? [];
    for (const top of ['crew-knit', 'sweatshirt']) {
      const s = shown(top, 'bomber');
      expect(count(s)).toBeLessThan(torso);
      s.forEach((v, j) => {
        expect(v).toBe(Boolean(TORSO_COLUMNS[j]) && Boolean(opening[j]));
      });
    }
  });

  it('never shows anything under the sleeves', () => {
    shown('crew-tee', 'denim-jacket').forEach((v, j) => {
      if (!TORSO_COLUMNS[j]) expect(v).toBe(false);
    });
  });
});
