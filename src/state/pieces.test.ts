import { describe, expect, it } from 'vitest';
import {
  chosenOf,
  dressed,
  isMine,
  mineLabel,
  mineRows,
  readiness,
  standIn,
  stillToAdd,
  whyNothing,
  withMine,
  wornIds,
  type Mine,
} from './pieces';

const CHINOS: Mine = { bottom: ['chinos', 'olive'] };

describe('the visitor’s pieces', () => {
  it('adds, changes and takes out one piece at a time', () => {
    const two = withMine(CHINOS, 'footwear', ['derby', 'black']);
    expect(two).toEqual({ ...CHINOS, footwear: ['derby', 'black'] });
    expect(withMine(two, 'bottom', null)).toEqual({ footwear: ['derby', 'black'] });
    expect(chosenOf(CHINOS)).toEqual({ bottom: { garmentId: 'chinos', colorId: 'olive' } });
  });

  it('gives a suit the place of the trousers, and trousers the place of a suit', () => {
    const suit = withMine(CHINOS, 'layer', ['suit', 'navy']);
    expect(suit).toEqual({ layer: ['suit', 'navy'] });
    expect(withMine(suit, 'bottom', ['jeans', 'mid-wash'])).toEqual({
      bottom: ['jeans', 'mid-wash'],
    });
    expect(mineRows(suit).map((r) => r.label)).toEqual(['Suit', 'Top', 'Shoes']);
  });

  it('is ready with one to three pieces, a suit counting as two', () => {
    expect(readiness({})).toBe('none');
    expect(readiness(CHINOS)).toBe('ready');
    const suit: Mine = { layer: ['suit', 'navy'], top: ['dress-shirt', 'optic-white'] };
    expect(readiness(suit)).toBe('ready');
    expect(readiness(withMine(suit, 'footwear', ['oxford', 'black']))).toBe('whole');
  });

  it('shows the pieces on the figure and the rest in grey, and says which is which', () => {
    expect(standIn(CHINOS).key).toBe(
      'layer:none~top:ocbd.light-grey~bottom:chinos.olive~footwear:derby.light-grey',
    );
    expect(mineLabel({})).toBe('The grey pieces are ours to pick.');
    expect(mineLabel(withMine(CHINOS, 'footwear', ['derby', 'black']))).toBe(
      'Your olive chinos and black open formal lace-ups. The grey pieces are ours to pick.',
    );
    expect(mineRows(CHINOS).map((r) => r.piece?.name ?? null)).toEqual([
      null,
      null,
      'Olive chinos',
      null,
    ]);
  });

  it('knows which pieces on an outfit are still the visitor’s', () => {
    const outfit = {
      layer: null,
      top: ['ocbd', 'optic-white'],
      bottom: ['chinos', 'olive'],
      footwear: ['derby', 'black'],
    } as const;
    expect(isMine(CHINOS, 'bottom', outfit)).toBe(true);
    expect(isMine(CHINOS, 'top', outfit)).toBe(false);
    expect(isMine(CHINOS, 'bottom', { ...outfit, bottom: ['chinos', 'navy'] })).toBe(false);
  });

  it('can be checked with a top, a bottom or a suit, and shoes', () => {
    const suit: Mine = { layer: ['suit', 'navy'], top: ['dress-shirt', 'optic-white'] };
    expect(dressed(suit)).toBe(false);
    expect(stillToAdd(suit)).toBe('Still to add: shoes.');
    expect(stillToAdd({})).toBe('Still to add: a top, a bottom and shoes.');
    expect(wornIds(suit)).toBeNull();
    const whole = withMine(suit, 'footwear', ['oxford', 'black']);
    expect(wornIds(whole)).toEqual({ ...whole, bottom: null });
    expect(stillToAdd(whole)).toBe('');
    // A jacket is optional.
    const noJacket = withMine(whole, 'bottom', ['chinos', 'olive']);
    expect(wornIds(noJacket)).toEqual({ ...noJacket, layer: null });
    expect(mineLabel(noJacket, 'check')).not.toContain('grey');
    expect(mineLabel(CHINOS, 'check')).toBe('Your olive chinos. The grey pieces aren’t added yet.');
  });

  it('says why nothing goes with them', () => {
    expect(whyNothing({ bottom: ['sweatpants', 'mid-grey'] }, 'interview', null)).toMatch(
      /^Joggers are .+Job interview is .+\.$/,
    );
    const release = { slot: 'top', what: 'colour', restores: 9 } as const;
    expect(whyNothing(CHINOS, 'friends', { gate: null, release, pref: null })).toBe(
      'Your top would work in another colour.',
    );
  });
});
