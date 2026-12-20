import { describe, expect, it } from 'vitest';
import { COLORS } from '../../data/colors';
import { GARMENTS } from '../../data/garments';
import { pickColours } from './pickColours';

const chinos = GARMENTS.find((g) => g.id === 'chinos');
if (!chinos) throw new Error('no chinos');

describe('the picker for a piece you own', () => {
  it('lists every library colour once, for every garment', () => {
    for (const garment of GARMENTS) {
      const ids = pickColours(garment, '').groups.flatMap((g) => g.ids);
      expect([...ids].sort(), garment.id).toEqual(COLORS.map((c) => c.id).sort());
    }
    expect(pickColours(chinos, '').groups.map((g) => g.name)).toEqual([
      'Usual for chinos',
      'Less common',
      'Not usual for chinos',
    ]);
  });

  it('chooses the one colour a search names, and says when it goes by another name', () => {
    expect(pickColours(chinos, 'olive').named).toBe('olive');
    const maroon = pickColours(chinos, 'maroon');
    expect(maroon).toMatchObject({ named: 'burgundy', note: '“maroon” is called Burgundy here.' });
    expect(pickColours(chinos, 'green').named).toBeNull();
  });

  it('never mentions a chooser the new app doesn’t have', () => {
    expect(pickColours(chinos, 'zzz').note).toBe(
      'No colour called “zzz”. Try a family, like green or brown.',
    );
  });
});
