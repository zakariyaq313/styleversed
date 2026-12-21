import { describe, expect, it } from 'vitest';
import { COLORS } from '../../data/colors';
import { GARMENTS } from '../../data/garments';
import { COLOUR_TABS, coloursIn, pickColours, tabOf } from './pickColours';

const chinos = GARMENTS.find((g) => g.id === 'chinos');
if (!chinos) throw new Error('no chinos');
const families = COLOUR_TABS.map((t) => t.value).filter((t) => t !== 'usual');

describe('the picker for a piece you own', () => {
  it('has every library colour under one family, in two rows of tiles at most', () => {
    const ids = families.flatMap((family) => coloursIn(chinos, family));
    expect([...ids].sort()).toEqual(COLORS.map((c) => c.id).sort());
    for (const tab of COLOUR_TABS) {
      expect(coloursIn(chinos, tab.value).length, tab.label).toBeLessThanOrEqual(12);
    }
  });

  it('opens on the usual colours, or the family of a chosen colour that isn’t usual', () => {
    expect(coloursIn(chinos, 'usual')).toEqual(expect.arrayContaining([...chinos.colors]));
    expect(tabOf(chinos, null)).toBe('usual');
    expect(tabOf(chinos, 'navy')).toBe('usual');
    expect(tabOf(chinos, 'lavender')).toBe('yellow-purple');
    for (const garment of GARMENTS) {
      for (const { id } of COLORS) {
        expect(coloursIn(garment, tabOf(garment, id)), `${id} ${garment.id}`).toContain(id);
      }
    }
  });

  it('chooses the one colour a search names, and says when it goes by another name', () => {
    expect(pickColours(chinos, 'olive')).toMatchObject({ named: 'olive', found: null });
    const maroon = pickColours(chinos, 'maroon');
    expect(maroon).toMatchObject({ named: 'burgundy', note: '“maroon” is called Burgundy here.' });
  });

  it('shows what a family word or part of a name finds', () => {
    const green = pickColours(chinos, 'green');
    expect(green.named).toBeNull();
    expect(green.found).toContain('olive');
    expect(pickColours(chinos, '').found).toBeNull();
  });

  it('never mentions a chooser the new app doesn’t have', () => {
    expect(pickColours(chinos, 'zzz')).toMatchObject({
      found: null,
      note: 'No colour called “zzz”. Try a family, like green or brown.',
    });
  });
});
