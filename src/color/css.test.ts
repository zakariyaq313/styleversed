import { describe, expect, it } from 'vitest';
import { cssColor, hexToOklch, oklchToHex, parseOklch } from './css.ts';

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

describe('cssColor', () => {
  it('writes an in-gamut colour as oklch() with rounded values', () => {
    expect(cssColor([0.5, 0.1, 30])).toBe('oklch(0.5 0.1 30)');
  });

  it('gamut-maps first, so the browser never clips and shifts the hue', () => {
    const [l, c, h] = parseOklch(cssColor([0.6, 0.35, 142])) ?? [];
    // The CSS Color 4 method allows a final clip within its 0.02 JND, so L and h move slightly.
    expect(Math.abs((l ?? 0) - 0.6)).toBeLessThan(0.02);
    expect(c).toBeLessThan(0.3);
    expect(Math.abs((h ?? 0) - 142)).toBeLessThan(3);
  });
});

describe('hex codes', () => {
  it('round-trips a code through OKLCH', () => {
    const c = hexToOklch('#72303f');
    expect(c).not.toBeNull();
    if (c) expect(oklchToHex(c)).toBe('#72303f');
  });

  it('accepts a code without the hash, in either case', () => {
    expect(hexToOklch('72303F')).toEqual(hexToOklch('#72303f'));
  });

  it('rejects anything but six hex digits', () => {
    expect(hexToOklch('#7230')).toBeNull();
    expect(hexToOklch('wine')).toBeNull();
  });
});
