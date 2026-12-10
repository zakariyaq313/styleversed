import { describe, expect, it } from 'vitest';
import { GARMENTS } from './garments';
import { garmentPhrase, isPluralName, lowerName, rangeText } from './wording';

const g = (id: string) => {
  const found = GARMENTS.find((x) => x.id === id);
  if (!found) throw new Error(id);
  return found;
};

describe('garment wording', () => {
  it('lowers a plain name for the middle of a sentence, keeping T-shirt and proper nouns', () => {
    expect(lowerName(g('ocbd'))).toBe('casual shirt');
    expect(lowerName(g('crew-tee'))).toBe('T-shirt');
    expect(lowerName(g('chelsea-boot'))).toBe('leather Chelsea boot');
  });

  it('knows names that are already plural', () => {
    expect(isPluralName(g('sweatpants'))).toBe(true);
    expect(isPluralName(g('chinos'))).toBe(true);
    expect(isPluralName(g('wool-trousers'))).toBe(true);
    expect(isPluralName(g('ocbd'))).toBe(false);
  });

  it('adds the right article, and none to plural names', () => {
    expect(garmentPhrase(g('oxford'))).toBe('a closed formal lace-up');
    expect(garmentPhrase(g('overcoat'))).toBe('an overcoat');
    expect(garmentPhrase(g('sweatpants'))).toBe('joggers');
    expect(garmentPhrase(g('crew-tee'))).toBe('a T-shirt');
  });

  it('describes a formality range the way step 3 says it', () => {
    expect(rangeText({ min: 1, max: 1 })).toBe('Lounge only');
    expect(rangeText({ min: 4, max: 5 })).toBe('Business casual and up');
    expect(rangeText({ min: 1, max: 2 })).toBe('up to Casual');
    expect(rangeText({ min: 2, max: 4 })).toBe('Casual to Business casual');
  });
});
