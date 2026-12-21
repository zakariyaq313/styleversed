/**
 * The theme from the outfit (CLAUDE.md §8.2), in one mode: a backdrop the clothes stand clear of, and
 * the page, ink and focus ring around it.
 *
 * Every token is gamut-mapped and rounded (L and C to three places, H to one) before anything is
 * measured against it, so the contrast the tests check is the contrast the browser draws.
 */
import { contrastRatio } from '../color/contrast';
import type { Oklch } from '../color/convert';
import { hexToOklch } from '../color/css';
import { toSrgbGamut } from '../color/gamut';
import { SLOTS } from '../data/garments';
import type { ResolvedOutfit } from '../engine/resolve';
import type { SlotRead } from '../engine/rules';
import { backdrop } from './backdrop';
import { FOCUS_TONES } from './roles';

export type ColorMode = 'light' | 'dark';

/** One coloured block of the outfit. A suit is two items: its layer and its bottom. */
export interface ThemeItem {
  slot: SlotRead;
  color: Oklch;
}

/** The hue used when nothing in the outfit is chromatic enough to have one. */
export const NEUTRAL_HUE = 260;

/** Below this chroma a colour's hue is noise, so it doesn't steer the outfit hue. */
const HUE_CHROMA_MIN = 0.02;

export interface ThemeTokens {
  surface: Oklch;
  'surface-raised': Oklch;
  'focus-inner': Oklch;
  'focus-outer': Oklch;
  stage: Oklch;
  'on-stage': Oklch;
  'on-stage-muted': Oklch;
  ink: Oklch;
  'ink-muted': Oklch;
}

/** Cached and shared by every caller, so read-only throughout. */
export interface Theme {
  readonly mode: ColorMode;
  readonly hue: number;
  readonly tokens: Readonly<ThemeTokens>;
}

/** Each mode's page and the raise of its cards. The page is a plain grey (D67). */
const PAGE = {
  light: { l: 0.95, raise: 0.035 },
  dark: { l: 0.2, raise: 0.05 },
} as const;

/** The figure's backdrop before there is an outfit: a plain grey, as light as the coloured one. */
const BARE_STAGE = { light: 0.86, dark: 0.8 } as const;

/** The fixed text colours (D54): they reach their floors on the page, so no solving. */
const INK = {
  light: { ink: '#17181A', muted: '#55574F' },
  dark: { ink: '#F7F6F1', muted: '#A3A49C' },
} as const;
/** What's written on the backdrop: the light mode's ink, and a muted tone a little darker than its. */
const ON_STAGE = { ink: '#17181A', muted: '#44463F' } as const;

const round = (n: number, places: number) => Number(n.toFixed(places));

/** A colour as written to CSS. */
export function token(color: Oklch): Oklch {
  const [l, c, h] = toSrgbGamut(color);
  return [round(l, 3), round(c, 3), round(h, 1)];
}

const fixed = (code: string): Oklch => {
  const c = hexToOklch(code);
  if (!c) throw new Error(`Not a colour code: ${code}`);
  return token(c);
};

const AREA: ReadonlyMap<string, number> = new Map(SLOTS.map((s) => [s.id, s.areaWeight]));
const areaOf = (slot: SlotRead): number => AREA.get(slot) ?? 0;

const rad = (deg: number) => (deg * Math.PI) / 180;

/** The outfit's hue: the circular mean of its hues, weighted by area × chroma (near-greys don't count). */
export function outfitHue(items: readonly ThemeItem[]): number {
  let x = 0;
  let y = 0;
  for (const { slot, color } of items) {
    const [, c, h] = color;
    if (c < HUE_CHROMA_MIN) continue;
    const w = areaOf(slot) * c;
    x += w * Math.cos(rad(h));
    y += w * Math.sin(rad(h));
  }
  // Opposite hues of equal weight cancel out; what's left is float noise, not a hue.
  if (Math.hypot(x, y) < 1e-9) return NEUTRAL_HUE;
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/** The theme for these items in one mode. With no items, the neutral first-load theme. */
export function deriveTheme(items: readonly ThemeItem[], mode: ColorMode): Theme {
  const hue = outfitHue(items);
  const page = PAGE[mode];
  const surface = token([page.l, 0, hue]);
  const stage =
    items.length > 0
      ? backdrop(
          items.map(({ slot, color }) => ({ slot, color, area: areaOf(slot) })),
          mode,
          token,
        )
      : token([BARE_STAGE[mode], 0, hue]);

  // The ring tone nearer the surface goes inside, so the outer one shows against the page.
  const pale = token([...FOCUS_TONES.light, hue]);
  const dark = token([...FOCUS_TONES.dark, hue]);
  const [inner, outer] =
    contrastRatio(pale, surface) < contrastRatio(dark, surface) ? [pale, dark] : [dark, pale];

  return {
    mode,
    hue,
    tokens: {
      surface,
      'surface-raised': token([page.l + page.raise, 0, hue]),
      'focus-inner': inner,
      'focus-outer': outer,
      stage,
      'on-stage': fixed(ON_STAGE.ink),
      'on-stage-muted': fixed(ON_STAGE.muted),
      ink: fixed(INK[mode].ink),
      'ink-muted': fixed(INK[mode].muted),
    },
  };
}

/** The outfit's coloured blocks, in slot order; a suit counts as its layer and its bottom. */
export function themeItems(o: ResolvedOutfit): ThemeItem[] {
  const items: ThemeItem[] = [];
  if (o.layer) items.push({ slot: 'layer', color: o.layer.color.oklch });
  items.push({ slot: 'top', color: o.top.color.oklch });
  items.push({ slot: 'bottom', color: o.bottom.color.oklch });
  items.push({ slot: 'footwear', color: o.footwear.color.oklch });
  return items;
}

export interface Themes {
  light: Theme;
  dark: Theme;
}

const CACHE_SIZE = 200;
const cache = new Map<string, Themes>();

/** Both modes for these items, derived once and kept (switching mode then costs nothing). */
export function themeFor(items: readonly ThemeItem[]): Themes {
  const key = items.map(({ slot, color }) => `${slot}:${color.join(',')}`).join('~');
  const hit = cache.get(key);
  if (hit) {
    // Least recently used goes first: a hit moves to the back of the queue.
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  const themes = { light: deriveTheme(items, 'light'), dark: deriveTheme(items, 'dark') };
  if (cache.size >= CACHE_SIZE) {
    const oldest = cache.keys().next();
    if (!oldest.done) cache.delete(oldest.value);
  }
  cache.set(key, themes);
  return themes;
}

/** The custom properties a theme writes, e.g. `--surface: oklch(0.95 0.004 262.1)`. */
export function themeVars(theme: Theme): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [name, [l, c, h]] of Object.entries(theme.tokens)) {
    vars[`--${name}`] = `oklch(${String(l)} ${String(c)} ${String(h)})`;
  }
  return vars;
}
