import { describe, expect, it } from 'vitest';
import { parseOklch } from './css.ts';

describe('parseOklch', () => {
  it('reads the oklch() form tokens.css and deriveTheme write', () => {
    expect(parseOklch('oklch(0.95 0 260)')).toEqual([0.95, 0, 260]);
    expect(parseOklch(' oklch(0.427 0.02 258.4) ')).toEqual([0.427, 0.02, 258.4]);
  });

  it('accepts a percentage lightness and a deg unit', () => {
    const [l, c, h] = parseOklch('oklch(42.7% 0.02 260deg)') ?? [];
    expect(l).toBeCloseTo(0.427, 12);
    expect([c, h]).toEqual([0.02, 260]);
  });

  it('rejects anything else', () => {
    expect(parseOklch('#ffffff')).toBeNull();
    expect(parseOklch('oklch(0.5 0.1)')).toBeNull();
    expect(parseOklch('oklch(from red l c h)')).toBeNull();
    expect(parseOklch('')).toBeNull();
  });
});
