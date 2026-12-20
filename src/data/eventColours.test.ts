import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COLORS } from './colors';
import { ACCENTS, COLOUR_ROWS, accentsAt, colourLeanAt, type ColourRow } from './eventColours';
import { LEAN_EVENTS } from './eventLeans';
import { GARMENTS } from './garments';

const DOC = readFileSync(new URL('../../docs/styling-rules.md', import.meta.url), 'utf8');
const SECTION = DOC.slice(
  DOC.indexOf('\n**Colours per event**'),
  DOC.indexOf('\n## Ranking (D12)'),
);
const rows = SECTION.split('\n')
  .filter((line) => line.startsWith('|'))
  .map((line) =>
    line
      .slice(1, -1)
      .split('|')
      .map((cell) => cell.trim()),
  );
const MARK: Readonly<Record<string, ColourRow['lean']>> = {
  '++': 'leads',
  '+': 'in',
  '−': 'out',
  '✗': 'never',
};
const garment = (id: string) => {
  const g = GARMENTS.find((x) => x.id === id);
  if (!g) throw new Error(id);
  return g;
};

describe('the colour table', () => {
  it('is the table in styling-rules.md, row for row', () => {
    const doc = rows
      .filter((r) => r.length === 4 && MARK[r[1] ?? ''])
      .map(([when = '', mark = '', pieces, colours = '']) => {
        const [event, only] = when.split(', ');
        const timed = only === 'day' || only === 'evening';
        return {
          event,
          ...(only ? { [timed ? 'time' : 'weather']: only } : {}),
          lean: MARK[mark],
          pieces,
          colours: colours.split(', '),
        };
      });
    expect(COLOUR_ROWS).toEqual(doc);
  });

  it('gives each event one accent budget, as the doc lists them', () => {
    for (const [accent, events = ''] of rows.filter((r) => r.length === 2)) {
      for (const event of events.split(', ').filter((e) => e in ACCENTS))
        expect(ACCENTS[event], event).toBe(accent);
    }
    expect(Object.keys(ACCENTS).sort()).toEqual([...LEAN_EVENTS].sort());
  });

  it('names only our events and colours', () => {
    const ids = new Set<string>(COLORS.map((c) => c.id));
    for (const { event, colours } of COLOUR_ROWS) {
      expect(LEAN_EVENTS).toContain(event);
      for (const c of colours) expect(ids.has(c), c).toBe(true);
    }
  });

  it('leans by the piece: light trousers lean out on a travel day, a light top doesn’t', () => {
    expect(colourLeanAt(garment('chinos'), 'cream', 'travel')).toBe('out');
    expect(colourLeanAt(garment('crew-tee'), 'cream', 'travel')).toBe('in');
  });

  it('lets the stricter row win where two meet', () => {
    expect(colourLeanAt(garment('sport-coat'), 'stone', 'office')).toBe('in');
    expect(colourLeanAt(garment('suit'), 'stone', 'office')).toBe('out');
  });

  it('turns a wedding’s palette with the time of day, and only then', () => {
    const suit = garment('suit');
    expect(colourLeanAt(suit, 'light-grey', 'wedding', 'day')).toBe('leads');
    expect(colourLeanAt(suit, 'navy', 'wedding', 'day')).toBe('neutral');
    expect(colourLeanAt(suit, 'navy', 'wedding', 'evening')).toBe('leads');
    expect(colourLeanAt(suit, 'navy', 'wedding')).toBe('neutral');
    for (const time of ['day', 'evening', undefined] as const)
      expect(colourLeanAt(suit, 'cream', 'wedding', time)).toBe('never');
  });

  it('has nothing to say without an event', () => {
    expect(colourLeanAt(garment('suit'), 'navy', undefined)).toBe('neutral');
    expect(colourLeanAt(garment('suit'), 'navy', 'none')).toBe('neutral');
    expect(accentsAt('none')).toBe('welcome');
  });
});
