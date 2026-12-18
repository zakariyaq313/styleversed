/**
 * The first-load theme in tokens.css (the neutral item, before any piece is chosen) must pass the
 * same targets deriveTheme solves for, in both modes, measured with our own contrast maths.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../color/contrast.ts';
import type { Oklch } from '../color/convert.ts';
import { parseOklch } from '../color/css.ts';
import { FOCUS_TONES, ROLES } from '../theme/roles.ts';

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');

/** The --token: oklch(...) declarations of the first rule whose selector ends with `selector {`. */
function tokensOf(selector: string): ReadonlyMap<string, Oklch> {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`tokens.css has no ${selector} rule`);
  const block = css.slice(start, css.indexOf('}', start));
  const tokens = new Map<string, Oklch>();
  for (const [, name = '', value = ''] of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    const color = parseOklch(value);
    if (color) tokens.set(name, color);
  }
  return tokens;
}

const MODES = {
  light: tokensOf(`[data-mode='light']`),
  dark: tokensOf(`[data-mode='dark']`),
};

function token(mode: ReadonlyMap<string, Oklch>, name: string): Oklch {
  const color = mode.get(name);
  if (!color) throw new Error(`tokens.css has no --${name}`);
  return color;
}

describe.each(Object.entries(MODES))('tokens.css, %s first-load theme', (_, mode) => {
  it('declares every role, the same in both modes', () => {
    for (const role of ROLES) expect(mode.has(role.token), role.token).toBe(true);
    expect([...mode.keys()].sort()).toEqual([...MODES.light.keys()].sort());
  });

  it.each(ROLES.filter((r) => r.against))(
    '$token meets its target on the harder ground',
    (role) => {
      const { tokens, target, floor } = role.against ?? { tokens: [], target: 0, floor: 3 };
      const worst = Math.min(
        ...tokens.map((g) => contrastRatio(token(mode, role.token), token(mode, g))),
      );
      expect(worst).toBeGreaterThanOrEqual(floor);
      // The solver rounds L to three places, so it may land a hair under its aim.
      expect(worst).toBeGreaterThan(target - 0.02);
    },
  );

  it('draws the focus ring with a tone that stands out on both grounds', () => {
    for (const ground of ['surface', 'surface-raised']) {
      const ring = Math.max(
        contrastRatio(token(mode, 'focus-inner'), token(mode, ground)),
        contrastRatio(token(mode, 'focus-outer'), token(mode, ground)),
      );
      expect(ring, ground).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('draws the ring from the two focus tones', () => {
    const tones = [token(mode, 'focus-inner'), token(mode, 'focus-outer')].map(([l, c]) => [l, c]);
    expect(tones).toContainEqual([...FOCUS_TONES.light]);
    expect(tones).toContainEqual([...FOCUS_TONES.dark]);
  });

  it('puts the ring tone nearer the surface inside', () => {
    const surface = token(mode, 'surface');
    expect(contrastRatio(token(mode, 'focus-inner'), surface)).toBeLessThan(
      contrastRatio(token(mode, 'focus-outer'), surface),
    );
  });
});

/** The value of a custom property in a block of tokens.css, whitespace collapsed. */
function declared(selector: string, name: string): string | undefined {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf('}', start));
  const match = new RegExp(`--${name}:\\s*([^;]+);`).exec(block);
  return match?.[1]?.replace(/\s+/g, ' ').trim();
}

describe('the redesign’s foundations (D54, canvas FD1 and FD5)', () => {
  it('sets the type scale the owner approved', () => {
    const scale: Record<string, string> = {
      'type-d1': '800 56px/0.95 var(--font-heading)',
      'type-d2': '800 34px/1 var(--font-heading)',
      'type-d3': '800 26px/1 var(--font-heading)',
      'type-lead': '400 18px/1.45 var(--font-ui)',
      'type-body': '400 16px/1.4 var(--font-ui)',
      'type-interface': '600 15px/1.3 var(--font-ui)',
      'type-small': '400 14px/1.45 var(--font-ui)',
      'type-meta': '600 13px/1.3 var(--font-ui)',
      'type-caps': '600 12px/1.2 var(--font-ui)',
      'type-fine': '400 12px/1.15 var(--font-ui)',
    };
    for (const [name, value] of Object.entries(scale))
      expect(declared(':root', name), name).toBe(value);
    expect(declared(':root', 'font-heading')).toMatch(/^'Bricolage Grotesque Variable'/);
  });

  it('sets the corners, lifts and space the owner approved', () => {
    const shape: Record<string, string> = {
      'corner-pill': '999px',
      'corner-stage': '32px',
      'corner-dialog': '28px',
      'corner-card': '24px',
      'corner-stamp': '18px',
      'corner-toast': '16px',
      'corner-note': '12px',
      'corner-key': '7px',
    };
    for (const [name, value] of Object.entries(shape))
      expect(declared(':root', name), name).toBe(value);
    for (const px of [4, 8, 12, 16, 20, 24, 32, 48])
      expect(declared(':root', `space-${String(px)}`)).toBe(`${String(px)}px`);
    for (const lift of ['lift-float', 'lift-toast', 'lift-dialog'])
      expect(declared(':root', lift), lift).toBeDefined();
  });
});
