import { describe, expect, it } from 'vitest';
import { describeColor } from './describe.ts';

describe('describeColor (plain words for a colour the user picked)', () => {
  it('names neutrals by lightness', () => {
    expect(describeColor([0.97, 0.005, 100])).toBe('white');
    expect(describeColor([0.8, 0.01, 250])).toBe('light grey');
    expect(describeColor([0.6, 0.0, 0])).toBe('grey');
    expect(describeColor([0.4, 0.02, 250])).toBe('dark grey');
    expect(describeColor([0.2, 0.01, 250])).toBe('black');
  });

  it('matches the design’s worked examples', () => {
    expect(describeColor([0.405, 0.095, 8])).toBe('deep red'); // the dark red shirt
    expect(describeColor([0.88, 0.25, 142])).toBe('bright green'); // the far "neon" colour
  });

  it('adds a tone word for light and dark colours', () => {
    expect(describeColor([0.9, 0.04, 250])).toBe('pale blue');
    expect(describeColor([0.78, 0.06, 250])).toBe('light blue');
    expect(describeColor([0.3, 0.08, 260])).toBe('dark blue');
    expect(describeColor([0.6, 0.08, 260])).toBe('blue');
  });

  it('reads low-chroma warm hues as browns and olives', () => {
    expect(describeColor([0.45, 0.06, 60])).toBe('deep brown');
    expect(describeColor([0.55, 0.06, 120])).toBe('olive');
  });
});
