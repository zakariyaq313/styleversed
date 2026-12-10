/**
 * Ranking speed on the worst cases (CLAUDE.md §7.12): one chosen piece, no event or a broad one.
 * Not a test: it prints a table. Run `BENCH=1 pnpm exec vitest run enumerate.bench`. The guard
 * against regressions is enumerate.perf.test.ts.
 */
import { describe, it } from 'vitest';
import { rankAll } from './enumerate.ts';
import type { RankRequest, SlotChoice } from './enumerate.ts';
import type { ColorId } from '../data/colors.ts';

const piece = (garmentId: string, colorId: ColorId): SlotChoice => ({ garmentId, colorId });

const CASES: readonly (readonly [string, RankRequest])[] = [
  [
    'white Oxford shirt · any',
    { chosen: { top: piece('ocbd', 'optic-white') }, ctx: { occasion: 'any' } },
  ],
  [
    'stone chinos · any',
    { chosen: { bottom: piece('chinos', 'stone') }, ctx: { occasion: 'any' } },
  ],
  [
    'navy soft blazer · any',
    { chosen: { layer: piece('unstructured-blazer', 'navy') }, ctx: { occasion: 'any' } },
  ],
  [
    'white sneakers · any',
    { chosen: { footwear: piece('leather-sneaker', 'optic-white') }, ctx: { occasion: 'any' } },
  ],
  [
    'white sneakers · casual',
    { chosen: { footwear: piece('leather-sneaker', 'optic-white') }, ctx: { occasion: 'casual' } },
  ],
  [
    'white sneakers · smart casual',
    {
      chosen: { footwear: piece('leather-sneaker', 'optic-white') },
      ctx: { occasion: 'smart-casual' },
    },
  ],
  [
    'chocolate suede loafers · any',
    { chosen: { footwear: piece('suede-loafer', 'chocolate') }, ctx: { occasion: 'any' } },
  ],
  [
    'white dress shirt · office',
    { chosen: { top: piece('dress-shirt', 'optic-white') }, ctx: { occasion: 'business-casual' } },
  ],
];

describe.skipIf(!process.env['BENCH'])('ranking speed', () => {
  it('prints the median of five runs per case', { timeout: 300_000 }, () => {
    const rows = CASES.map(([name, request]) => {
      rankAll(request);
      const times: number[] = [];
      let size = 0;
      for (let i = 0; i < 5; i++) {
        const t0 = performance.now();
        size = rankAll(request).size;
        times.push(performance.now() - t0);
      }
      times.sort((a, b) => a - b);
      return `${name.padEnd(32)}${String(size).padStart(9)} outfits${(times[2] ?? 0).toFixed(0).padStart(7)} ms`;
    });
    // Written straight to stdout: the test runner swallows console output.
    process.stdout.write(`\n${rows.join('\n')}\n`);
  });
});
