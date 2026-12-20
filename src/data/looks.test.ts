import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COLORS } from './colors';
import { GARMENTS } from './garments';
import { EARTHY, LOOKS } from './looks';
import { HOW_OPTIONS } from '../state/how';

const DOC = readFileSync(new URL('../../docs/styling-rules.md', import.meta.url), 'utf8');
const start = DOC.indexOf('\n## Looks and colour approach');
const rows = DOC.slice(start, DOC.indexOf('\n## ', start + 4))
  .split('\n')
  .filter((line) => line.startsWith('|'))
  .map((line) =>
    line
      .slice(1, -1)
      .split('|')
      .map((cell) => cell.trim()),
  );
const cell = (look: string, what: string): string[] => {
  const row = rows.find((r) => r[0] === look && r[1] === what);
  expect(row, `${look}, ${what}`).toBeDefined();
  return row?.[2] === '—' ? [] : (row?.[2]?.split(', ') ?? []);
};

describe('the looks', () => {
  it('are the ones in styling-rules.md, row for row', () => {
    for (const [look, def] of Object.entries(LOOKS)) {
      expect(def.wears, look).toEqual(cell(look, 'wears'));
      expect(def.avoids, look).toEqual(cell(look, 'avoids'));
      const cold = rows.find((r) => r[0] === look && r[1] === 'wears when cold');
      expect(def.wearsInCold?.join(', '), look).toBe(cold?.[2]);
      expect(def.colours, look).toEqual(cell(look, 'colours'));
      expect(def.avoidsColours, look).toEqual(cell(look, 'avoids colours'));
    }
    expect(EARTHY).toEqual(cell('earthy', 'colours'));
  });

  it('are the ones the How screen offers', () => {
    expect(['any', ...Object.keys(LOOKS)]).toEqual(HOW_OPTIONS.look.map((o) => o.value));
  });

  it('name only our garments and colours, and never both for and against', () => {
    const garments = new Set<string>(GARMENTS.map((g) => g.id));
    const colours = new Set<string>(COLORS.map((c) => c.id));
    for (const { wears, avoids, colours: palette, avoidsColours } of Object.values(LOOKS)) {
      for (const id of [...wears, ...avoids]) expect(garments.has(id), id).toBe(true);
      for (const id of [...palette, ...avoidsColours]) expect(colours.has(id), id).toBe(true);
      expect(wears.filter((id) => avoids.includes(id))).toEqual([]);
      expect(palette.filter((id) => avoidsColours.includes(id))).toEqual([]);
    }
  });
});
