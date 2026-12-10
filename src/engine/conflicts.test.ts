import { describe, expect, it } from 'vitest';
import { GARMENTS } from '../data/garments';
import { conflicts, type ChosenPiece } from './conflicts';

const piece = (slot: string, garmentId: string, colorId: string | null = null): ChosenPiece => {
  const garment = GARMENTS.find((g) => g.id === garmentId);
  if (!garment) throw new Error(garmentId);
  return { slot, garment, colorId };
};

describe('conflicts', () => {
  it('finds nothing in an ordinary outfit, or with nothing chosen', () => {
    expect(conflicts([], 'dinner')).toEqual([]);
    expect(
      conflicts([piece('top', 'ocbd', 'optic-white'), piece('bottom', 'chinos')], 'dinner'),
    ).toEqual([]);
  });

  it('allows one level of give between pieces (owner decision 2026-12-09)', () => {
    // A T-shirt (1–2) with formal lace-ups would be 2 apart; a T-shirt with leather loafers (3–4) is 1.
    expect(
      conflicts([piece('top', 'crew-tee'), piece('footwear', 'penny-loafer')], 'none'),
    ).toEqual([]);
  });

  it('flags two pieces two or more levels apart, casual piece first', () => {
    const found = conflicts(
      [piece('footwear', 'oxford', 'black'), piece('bottom', 'sweatpants', 'charcoal')],
      'none',
    );
    expect(found).toEqual([
      {
        kind: 'apart',
        slots: ['bottom', 'footwear'],
        text: 'Joggers (Lounge only) and a closed formal lace-up (Business casual and up) can’t be in the same outfit.',
      },
    ]);
  });

  it('flags a piece whose range misses the event’s window', () => {
    const found = conflicts([piece('bottom', 'sweatpants')], 'client');
    expect(found).toEqual([
      {
        kind: 'event',
        slots: ['bottom'],
        text: 'Joggers are Lounge only; Client meeting is Business formal.',
      },
    ]);
  });

  it('lets a near miss through: a T-shirt reaches smart casual’s window', () => {
    expect(conflicts([piece('top', 'crew-tee')], 'dinner')).toEqual([]);
  });

  it('uses the singular verb for a singular garment', () => {
    const [found] = conflicts([piece('top', 'crew-tee')], 'client');
    expect(found?.text).toBe('A T-shirt is up to Casual; Client meeting is Business formal.');
  });

  it('reads a chosen colour: outside its peak colours a garment tops out a level lower', () => {
    // Suede loafers reach Business casual only in their peak colours (chocolate, not sand).
    expect(conflicts([piece('footwear', 'suede-loafer', 'chocolate')], 'client')).toEqual([]);
    expect(conflicts([piece('footwear', 'suede-loafer', 'sand')], 'client')).toEqual([
      {
        kind: 'event',
        slots: ['footwear'],
        text: 'A suede loafer is Casual to Smart casual; Client meeting is Business formal.',
      },
    ]);
  });

  it('judges an undecided colour by the garment’s full range', () => {
    expect(conflicts([piece('footwear', 'suede-loafer')], 'client')).toEqual([]);
  });

  it('lists the apart pairs before the event misses, each once', () => {
    const found = conflicts([piece('bottom', 'sweatpants'), piece('footwear', 'oxford')], 'client');
    expect(found.map((c) => c.kind)).toEqual(['apart', 'event']);
    expect(found[1]?.slots).toEqual(['bottom']);
  });

  it('never flags anything for no event beyond the pieces themselves', () => {
    expect(conflicts([piece('bottom', 'sweatpants')], 'none')).toEqual([]);
    expect(conflicts([piece('bottom', 'sweatpants')], null)).toEqual([]);
  });
});
