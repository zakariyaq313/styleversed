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
