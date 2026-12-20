import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { JACKETS_SHOWN, LEAN_EVENTS, leanAt, type Lean } from './eventLeans';
import { GARMENTS } from './garments';
import { EVENTS, OCCASIONS } from './occasions';

const DOC = readFileSync(new URL('../../docs/styling-rules.md', import.meta.url), 'utf8');
const SECTION = DOC.slice(DOC.indexOf('\n## Events'), DOC.indexOf('\n## Ranking (D12)'));
const rows = SECTION.split('\n')
  .filter((line) => line.startsWith('|'))
  .map((line) =>
    line
      .slice(1, -1)
      .split('|')
      .map((cell) => cell.trim()),
  );

const MEANS: Readonly<Record<string, Lean>> = {
  '++': 'leads',
  '+': 'in',
  '○': 'neutral',
  W: 'neutral',
  '−': 'out',
  '✗': 'never',
  '✗w': 'outside',
};

describe('the lean table', () => {
  it('covers every event but "No particular event", in the app’s order', () => {
    expect(LEAN_EVENTS).toEqual(EVENTS.map((e) => e.id).filter((id) => id !== 'none'));
  });

  it('is the table in styling-rules.md, cell for cell', () => {
    const header = rows.find(([first]) => first === 'Garment')?.slice(1) ?? [];
    expect(header).toEqual(LEAN_EVENTS);
    for (const garment of ['none', ...GARMENTS.map((g) => g.id)]) {
      const row = rows.find(([first]) => first?.split(' ')[0] === garment);
      expect(row, garment).toHaveLength(13);
      header.forEach((event, i) => {
        const mark = row?.[i + 1] ?? '';
        expect(leanAt(garment, event), `${garment} at ${event}`).toBe(MEANS[mark]);
      });
    }
  });

  it('says "outside" exactly where the formality window leaves the garment out', () => {
    for (const { id, occasion } of EVENTS.filter((e) => e.id !== 'none')) {
      const [lo, hi] = OCCASIONS[occasion].window;
      for (const { id: garment, formality } of GARMENTS) {
        const out = formality.max < lo || formality.min > hi;
        expect(leanAt(garment, id) === 'outside', `${garment} at ${id}`).toBe(out);
      }
    }
  });

  it('gives each event its share of tailored jackets, as the doc lists them', () => {
    for (const event of LEAN_EVENTS) {
      const row = rows.find(([first, , , more]) => first === event && more === undefined);
      expect(JACKETS_SHOWN[event], event).toEqual(row?.slice(1).map(Number));
    }
  });

  it('has nothing to say without an event', () => {
    expect(leanAt('suit', undefined)).toBeNull();
    expect(leanAt('suit', 'none')).toBeNull();
  });
});
