import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../color/contrast';
import type { Oklch } from '../color/convert';
import { hexToOklch, parseOklch } from '../color/css';
import { deltaEOK } from '../color/gamut';
import { COLOR_BY_ID, COLORS } from '../data/colors';
import { ROLES } from './roles';
import type { ColorId } from '../data/colors';
import {
  deriveTheme,
  NEUTRAL,
  outfitHue,
  themeFor,
  themeVars,
  type ThemeItem,
} from './deriveTheme';

const colour = (id: string): Oklch => {
  const c = COLOR_BY_ID.get(id as ColorId);
  if (!c) throw new Error(id);
  return c.oklch;
};

const css = readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8');

function firstLoad(selector: string): Map<string, Oklch> {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf('}', start));
  const tokens = new Map<string, Oklch>();
  for (const [, name = '', value = ''] of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    const c = parseOklch(value);
    if (c) tokens.set(name, c);
  }
  return tokens;
}

describe('deriveTheme before any piece is chosen', () => {
  it.each([
    ['light', `[data-mode='light']`],
    ['dark', `[data-mode='dark']`],
  ] as const)('gives the %s first-load theme tokens.css ships', (mode, selector) => {
    const vars = themeVars(deriveTheme([], mode));
    const expected = firstLoad(selector);
    expect(expected.size).toBeGreaterThan(10);
    for (const [name, value] of expected) {
      const got = parseOklch(vars[`--${name}`] ?? '');
      expect(got, name).not.toBeNull();
      if (got) expect(deltaEOK(got, value), name).toBeLessThan(0.002);
    }
  });

  it('derives from the neutral grey', () => {
    expect(NEUTRAL).toEqual([0.62, 0, 0]);
  });
});

describe('outfitHue', () => {
  it('ignores near-greys and weights by area × chroma', () => {
    const navy = colour('navy');
    const hue = outfitHue([
      { slot: 'top', color: colour('optic-white') },
      { slot: 'bottom', color: navy },
      { slot: 'footwear', color: colour('black') },
    ]);
    expect(hue).toBeCloseTo(navy[2], 6);
  });

  it('averages around the circle, not across it', () => {
    const hue = outfitHue([
      { slot: 'top', color: [0.6, 0.1, 350] },
      { slot: 'bottom', color: [0.6, 0.1 * (0.25 / 0.35), 10] },
    ]);
    expect(Math.min(hue, 360 - hue)).toBeLessThan(1e-6);
  });

  it('falls back to the neutral hue when opposite hues cancel out', () => {
    const hue = outfitHue([
      { slot: 'top', color: [0.6, 0.14, 0] },
      { slot: 'bottom', color: [0.6, 0.1, 180] },
    ]);
    expect(hue).toBe(260);
  });

  it('falls back to the neutral hue when nothing is chromatic', () => {
    expect(outfitHue([{ slot: 'top', color: colour('optic-white') }])).toBe(260);
  });
});

describe('deriveTheme', () => {
  const outfit: ThemeItem[] = [
    { slot: 'top', color: colour('optic-white') },
    { slot: 'bottom', color: colour('navy') },
    { slot: 'footwear', color: colour('chocolate') },
  ];

  it('tints the surface lightly at the outfit hue, capped at C 0.015', () => {
    for (const mode of ['light', 'dark'] as const) {
      const t = deriveTheme(outfit, mode);
      const meanC =
        (0.25 * colour('optic-white')[1] +
          0.35 * colour('navy')[1] +
          0.1 * colour('chocolate')[1]) /
        0.7;
      expect(t.tokens.surface[1]).toBeCloseTo(Math.min(0.015, meanC * 0.15), 3);
      expect(t.tokens.surface[0]).toBe(mode === 'light' ? 0.95 : 0.2);
    }
  });

  it('raises the raised surface 0.035 in light mode and 0.05 in dark', () => {
    expect(deriveTheme(outfit, 'light').tokens['surface-raised'][0]).toBeCloseTo(0.985, 3);
    expect(deriveTheme(outfit, 'dark').tokens['surface-raised'][0]).toBeCloseTo(0.25, 3);
  });

  it('inverts the figure panel against the page', () => {
    expect(deriveTheme(outfit, 'light').tokens.panel[0]).toBeCloseTo(0.255, 3);
    expect(deriveTheme(outfit, 'dark').tokens.panel[0]).toBeCloseTo(0.915, 3);
    expect(deriveTheme(outfit, 'dark').tokens.panel[1]).toBeLessThanOrEqual(0.012);
  });

  describe('the redesign (D54)', () => {
    it('puts the stage at the card’s tint in light mode and a step above the page in dark', () => {
      for (const mode of ['light', 'dark'] as const) {
        const t = deriveTheme(outfit, mode);
        expect(t.tokens.stage[0]).toBe(mode === 'light' ? 0.905 : 0.255);
        expect(t.tokens.stage[1]).toBeCloseTo(Math.min(0.012, 4 * t.tokens.surface[1]), 3);
        expect(t.tokens.stage[2]).toBeCloseTo(t.hue, 0);
      }
    });

    it('gives a grey outfit a grey stage', () => {
      const grey: ThemeItem[] = [{ slot: 'top', color: colour('mid-grey') }];
      // Far below a just-noticeable difference (about 0.02): the eye reads it as grey.
      expect(deriveTheme(grey, 'light').tokens.stage[1]).toBeLessThanOrEqual(0.005);
    });

    it('fixes the ink and the muted text for each mode, whatever the outfit', () => {
      const near = (t: Oklch, code: string) => deltaEOK(t, hexToOklch(code) ?? [0, 0, 0]) < 0.002;
      for (const items of [outfit, [{ slot: 'top' as const, color: colour('coral') }]]) {
        const light = deriveTheme(items, 'light').tokens;
        const dark = deriveTheme(items, 'dark').tokens;
        expect(near(light.ink, '#17181A') && near(light['ink-muted'], '#55574F')).toBe(true);
        expect(near(dark.ink, '#F7F6F1') && near(dark['ink-muted'], '#A3A49C')).toBe(true);
      }
    });

    it('solves the stage accent against the stage, not the page', () => {
      // Light blue is the outfit's most chromatic colour here, and too light for the pale stage.
      const pale: ThemeItem[] = [
        { slot: 'top', color: colour('light-blue') },
        { slot: 'bottom', color: colour('stone') },
      ];
      for (const mode of ['light', 'dark'] as const) {
        const t = deriveTheme(pale, mode).tokens;
        expect(contrastRatio(t['stage-accent'], t.stage)).toBeGreaterThanOrEqual(3);
        expect(contrastRatio(t['on-stage-accent'], t['stage-accent'])).toBeGreaterThanOrEqual(4.5);
      }
    });

    it('keeps the most chromatic colour on the stage when it already stands out', () => {
      const t = deriveTheme(outfit, 'light');
      expect(deltaEOK(t.tokens['stage-accent'], colour('navy'))).toBeLessThan(0.002);
    });
  });

  it('keeps the most chromatic colour as the accent when it already reaches 3.1:1', () => {
    const t = deriveTheme(outfit, 'light');
    expect(deltaEOK(t.tokens.accent, colour('navy'))).toBeLessThan(0.002);
  });

  it('moves the accent in lightness, not hue, when it is too close to the page', () => {
    const t = deriveTheme([{ slot: 'top', color: colour('coral') }], 'light');
    const ground = t.tokens['surface-raised'];
    expect(contrastRatio(colour('coral'), ground)).toBeLessThan(3.1);
    expect(contrastRatio(t.tokens.accent, ground)).toBeGreaterThanOrEqual(3);
    expect(Math.abs(t.tokens.accent[2] - colour('coral')[2])).toBeLessThan(2);
  });

  it('finds text for the accent even on a mid grey, where neither near tone reaches 4.5:1', () => {
    // A visitor's own grey can be the outfit's most chromatic colour (found by the invariant suite).
    for (let l = 0.4; l <= 0.75; l += 0.005) {
      for (const mode of ['light', 'dark'] as const) {
        const t = deriveTheme(
          [
            { slot: 'top', color: [0.05, 0, 0] },
            { slot: 'bottom', color: [l, 0.007, 0] },
          ],
          mode,
        );
        const ratio = contrastRatio(t.tokens['on-accent'], t.tokens.accent);
        expect(ratio, `${mode} L ${l.toFixed(3)}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('nudges the surface within its band when that sets more blocks apart', () => {
    const pale: ThemeItem[] = [
      { slot: 'top', color: colour('cream') },
      { slot: 'bottom', color: colour('camel') },
      { slot: 'footwear', color: colour('charcoal') },
    ];
    const t = deriveTheme(pale, 'light');
    const [l, c, h] = t.tokens.surface;
    const under = (x: number) => pale.filter((p) => contrastRatio(p.color, [x, c, h]) < 3).length;
    expect(deriveTheme(outfit, 'light').nudged).toBe(false);
    expect(t.nudged).toBe(true);
    expect(l).toBeGreaterThanOrEqual(0.92);
    expect(l).toBeLessThanOrEqual(0.97);
    expect(under(l)).toBeLessThan(under(0.95));
  });

  it('meets every role’s aim, not just its floor, on the values as written', () => {
    for (const mode of ['light', 'dark'] as const) {
      for (const c of COLORS) {
        const t = deriveTheme([{ slot: 'top', color: c.oklch }], mode);
        const tokens: Readonly<Record<string, Oklch>> = t.tokens;
        for (const role of ROLES) {
          if (!role.against || role.token === 'on-accent') continue;
          for (const g of role.against.tokens) {
            const [fg, bg] = [tokens[role.token], tokens[g]];
            if (!fg || !bg) throw new Error(role.token);
            expect(
              contrastRatio(fg, bg),
              `${mode} ${c.id} ${role.token} on ${g}`,
            ).toBeGreaterThanOrEqual(role.against.target);
          }
        }
      }
    }
  });

  it('outlines a block that would vanish into its ground, in its own hue', () => {
    const t = deriveTheme([{ slot: 'top', color: colour('charcoal') }], 'light');
    const outline = t.outlines.top?.panel;
    expect(contrastRatio(colour('charcoal'), t.tokens.panel)).toBeLessThan(3);
    expect(outline).toBeDefined();
    if (outline) expect(contrastRatio(outline, t.tokens.panel)).toBeGreaterThanOrEqual(3);
    expect(t.outlines.top?.page).toBeNull();
  });

  it('puts the ring tone nearer the surface inside', () => {
    for (const mode of ['light', 'dark'] as const) {
      const t = deriveTheme(outfit, mode);
      expect(contrastRatio(t.tokens['focus-inner'], t.tokens.surface)).toBeLessThan(
        contrastRatio(t.tokens['focus-outer'], t.tokens.surface),
      );
    }
  });
});

describe('themeFor', () => {
  it('derives both modes once per outfit', () => {
    const items: ThemeItem[] = [{ slot: 'top', color: colour('olive') }];
    const a = themeFor(items);
    const b = themeFor([{ slot: 'top', color: [...colour('olive')] }]);
    expect(b).toBe(a);
    expect(a.light.mode).toBe('light');
    expect(a.dark.mode).toBe('dark');
  });

  it('keeps the outfit you keep coming back to', () => {
    const current: ThemeItem[] = [{ slot: 'top', color: colour('burgundy') }];
    const first = themeFor(current);
    for (let i = 0; i < 250; i++) {
      themeFor([{ slot: 'top', color: [0.5, 0.05, i] }]);
      expect(themeFor(current)).toBe(first);
    }
  });
});
