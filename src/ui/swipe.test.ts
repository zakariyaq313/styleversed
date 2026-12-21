import { describe, expect, it } from 'vitest';
import { swipeOf } from './swipe';

describe('swipeOf', () => {
  it('names the way the finger went', () => {
    expect(swipeOf(-60, 8)).toBe('left');
    expect(swipeOf(60, -8)).toBe('right');
    expect(swipeOf(5, -60)).toBe('up');
    expect(swipeOf(-5, 60)).toBe('down');
  });

  it('leaves an unsteady tap and a slanted movement alone', () => {
    expect(swipeOf(-20, 6)).toBeNull();
    expect(swipeOf(50, 45)).toBeNull();
  });
});
