import { describe, expect, it } from 'vitest';
import { gaussianBlur, shiftDown } from './blur';

const W = 40;
const H = 30;

describe('gaussianBlur', () => {
  it('leaves a constant plane unchanged', () => {
    const out = gaussianBlur(new Float32Array(W * H).fill(0.7), W, 4);
    for (const v of out) expect(v).toBeCloseTo(0.7, 5);
  });

  it('spreads a single point into weights that sum to 1, symmetric about it', () => {
    const plane = new Float32Array(W * H);
    plane[15 * W + 20] = 1;
    const out = gaussianBlur(plane, W, 2);
    expect(out.reduce((a, v) => a + v, 0)).toBeCloseTo(1, 5);
    expect(out[15 * W + 18]).toBeCloseTo(out[15 * W + 22] ?? NaN, 6);
    expect(out[13 * W + 20]).toBeCloseTo(out[17 * W + 20] ?? NaN, 6);
    expect(out[15 * W + 20]).toBeGreaterThan(out[15 * W + 21] ?? Infinity);
  });

  it('mirrors what is at the edges, past rows with nothing in them', () => {
    const plane = new Float32Array(W * H);
    plane[0] = 1;
    plane[(H - 1) * W + W - 1] = 1;
    const out = gaussianBlur(plane, W, 2, 1);
    // Nothing is lost off the sides, and the two corners are each other's mirror image.
    expect(out.reduce((a, v) => a + v, 0)).toBeCloseTo(2, 5);
    out.forEach((v, i) => {
      expect(v).toBeCloseTo(out[out.length - 1 - i] ?? NaN, 6);
    });
    expect(out[15 * W + 20]).toBe(0);
  });
});

describe('shiftDown', () => {
  it('moves rows down by whole pixels and fills the top with zeros', () => {
    const plane = Float32Array.from({ length: W * H }, (_, i) => Math.floor(i / W) + 1);
    const out = shiftDown(plane, W, 3);
    for (let x = 0; x < W; x++) {
      expect(out[x]).toBe(0);
      expect(out[2 * W + x]).toBe(0);
      expect(out[3 * W + x]).toBe(1);
      expect(out[(H - 1) * W + x]).toBe(H - 3);
    }
  });

  it('blends neighbouring rows for a fractional shift', () => {
    const plane = Float32Array.from({ length: W * H }, (_, i) => Math.floor(i / W));
    const out = shiftDown(plane, W, 0.25);
    expect(out[10 * W]).toBeCloseTo(9.75, 5);
  });
});
