import { expect, it } from 'vitest';
import { composeFigure } from './compose';
import { loadFromDisk } from './figure.test-helpers';
import { figurePlan } from './plan';

// The slowest case: a short jacket over an untucked top, so the top's hem shadow is blurred.
// About 55 ms in Node on a desktop (session 13b); the bound is a guard against regressions, not a budget.
it('composes the slowest figure within a generous bound', () => {
  const plan = figurePlan({ layer: 'bomber', top: 'crew-tee', bottom: 'jeans', footwear: 'derby' });
  const garments = loadFromDisk(plan);
  const colors = {
    layer: [0.1, 0.12, 0.05] as const,
    top: [0.8, 0.8, 0.75] as const,
    bottom: [0.05, 0.07, 0.15] as const,
    footwear: [0.2, 0.1, 0.05] as const,
  };
  const run = () =>
    composeFigure(
      plan,
      garments,
      {
        layer: [...colors.layer],
        top: [...colors.top],
        bottom: [...colors.bottom],
        footwear: [...colors.footwear],
      },
      [33.6, 34.8, 36.8],
    );
  run();
  const times: number[] = [];
  for (let i = 0; i < 5; i++) {
    const t = performance.now();
    run();
    times.push(performance.now() - t);
  }
  times.sort((a, b) => a - b);
  if (process.env['BENCH']) console.log(`composeFigure: median ${(times[2] ?? 0).toFixed(1)} ms`);
  expect(times[2]).toBeLessThan(250);
});
