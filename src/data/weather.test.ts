import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HOW_OPTIONS } from '../state/how';
import { COLORS } from './colors';
import { GARMENTS } from './garments';
import { SEASON_ROWS, weatherLeanAt, type WeatherLean } from './weather';

const DOC = readFileSync(new URL('../../docs/styling-rules.md', import.meta.url), 'utf8');
const start = DOC.indexOf('\n## Weather');
const rows = DOC.slice(start, DOC.indexOf('\n## ', start + 4))
  .split('\n')
  .filter((line) => line.startsWith('|'))
  .map((line) =>
    line
      .slice(1, -1)
      .split('|')
      .map((cell) => cell.trim()),
  );
const MARK: Readonly<Record<string, WeatherLean>> = {
  '+': 'suits',
  '○': 'fine',
  '−': 'soft',
  '−−': 'strong',
  '✗': 'never',
};

describe('the weather tables', () => {
  it('give every garment, and no jacket, the lean styling-rules.md does', () => {
    const table = rows.filter((r) => r.length === 5 && MARK[r[1] ?? '']);
    expect(table.map((r) => r[0]).sort()).toEqual(['none', ...GARMENTS.map((g) => g.id)].sort());
    for (const [id = '', ...marks] of table) {
      const ours = (['hot', 'mild', 'cold', 'rainy'] as const).map((w) => weatherLeanAt(id, w));
      expect(ours, id).toEqual(marks.map((m) => MARK[m]));
    }
  });

  it('remove only what D42 settled: shorts and linen in the cold, an overcoat in the heat', () => {
    const never = GARMENTS.flatMap((g) =>
      (['hot', 'mild', 'cold', 'rainy'] as const)
        .filter((w) => weatherLeanAt(g.id, w) === 'never')
        .map((w) => `${g.id} ${w}`),
    );
    expect(never.sort()).toEqual(['linen-trousers cold', 'overcoat hot', 'shorts cold']);
  });

  it('give each colour the season styling-rules.md does', () => {
    const doc = rows
      .filter((r) => r.length === 3 && (r[0] === 'hot' || r[0] === 'cold'))
      .map(([season, strength, colours = '']) => ({
        season,
        strength,
        colours: colours.split(', '),
      }));
    expect(SEASON_ROWS).toEqual(doc);
    const ids = new Set<string>(COLORS.map((c) => c.id));
    const all = SEASON_ROWS.flatMap((r) => r.colours);
    for (const id of all) expect(ids.has(id), id).toBe(true);
    expect(new Set(all).size).toBe(all.length);
  });

  it('cover what the How screen offers, and say nothing for any weather', () => {
    for (const { value } of HOW_OPTIONS.weather)
      expect(weatherLeanAt('jeans', value) === null).toBe(value === 'any');
  });
});
