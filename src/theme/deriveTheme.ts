/**
 * The theme from the outfit (CLAUDE.md §8.2): every colour role, in one mode, solved from the
 * colours being worn. Rebuilt test-first from the approved design's own engine
 * (design-reference/source/theme.js), so the app shows what the design boards showed.
 *
 * Every token is gamut-mapped and rounded (L and C to three places, H to one) before anything is
 * measured against it, so the contrast the tests check is the contrast the browser draws.
 */
import { contrastRatio } from '../color/contrast';
import type { Oklch } from '../color/convert';
import { hexToOklch } from '../color/css';
import { SLOTS } from '../data/garments';
import type { ResolvedOutfit } from '../engine/resolve';
import type { SlotRead } from '../engine/rules';
import { blockGuard, GUARD_MIN, solveOn, token } from './guard';
import { FOCUS_TONES } from './roles';

export type ColorMode = 'light' | 'dark';

/** One coloured block of the outfit. A suit is two items: its layer and its bottom. */
export interface ThemeItem {
  slot: SlotRead;
  color: Oklch;
}

/** The grey the theme comes from before any piece is chosen. */
export const NEUTRAL: Oklch = [0.62, 0, 0];

/** The hue used when nothing in the outfit is chromatic enough to have one. */
export const NEUTRAL_HUE = 260;

/** Below this chroma a colour's hue is noise, so it doesn't steer the outfit hue. */
const HUE_CHROMA_MIN = 0.02;

export interface ThemeTokens {
  surface: Oklch;
  'surface-raised': Oklch;
  panel: Oklch;
  divider: Oklch;
  text: Oklch;
  'text-muted': Oklch;
  'on-panel': Oklch;
  'on-panel-muted': Oklch;
  border: Oklch;
  accent: Oklch;
  'accent-text': Oklch;
  'on-accent': Oklch;
  'focus-inner': Oklch;
  'focus-outer': Oklch;
  /** The redesign's roles (D54), beside the old ones until the cutover (D49). */
  stage: Oklch;
  ink: Oklch;
  'ink-muted': Oklch;
  'stage-accent': Oklch;
  'on-stage-accent': Oklch;
}

/** The outline a block needs to stand out on a ground, or null when it reaches 3:1 already. */
export interface Outlines {
  /** On the figure panel. */
  panel: Oklch | null;
  /** On the page: the surface and the raised surface, whichever is harder. */
  page: Oklch | null;
}

/** Cached and shared by every caller, so read-only throughout. */
export interface Theme {
  readonly mode: ColorMode;
  readonly hue: number;
  /** Whether the surface left its usual lightness so more blocks stand out. */
  readonly nudged: boolean;
  readonly tokens: Readonly<ThemeTokens>;
  readonly outlines: Readonly<Partial<Record<SlotRead, Readonly<Outlines>>>>;
}

/** Each mode's page lightness, the band it may be nudged within, and the raise of cards. */
const PAGE = {
  light: { l: 0.95, band: [0.92, 0.97], raise: 0.035, panel: 0.255, stage: 0.905 },
  dark: { l: 0.2, band: [0.17, 0.24], raise: 0.05, panel: 0.915, stage: 0.255 },
} as const;

/** The redesign's fixed text colours (D54): they reach their floors on every page tint, so no solving. */
const INK = {
  light: { ink: '#17181A', muted: '#55574F' },
  dark: { ink: '#F7F6F1', muted: '#A3A49C' },
} as const;
const fixed = (code: string): Oklch => {
  const c = hexToOklch(code);
  if (!c) throw new Error(`Not a colour code: ${code}`);
  return token(c);
};

/** The design's contrast aims; the WCAG floors they sit above are in roles.ts. */
const AIM = { text: 7.1, muted: 4.7, control: 3.1, accentText: 4.6 } as const;
const NUDGE_STEPS = 40;
/** The near-black offered as text on the accent (the focus ring's dark tone is 0.16). */
const ON_ACCENT_DARK = [0.15, 0.01] as const;

const AREA: ReadonlyMap<string, number> = new Map(SLOTS.map((s) => [s.id, s.areaWeight]));
const areaOf = (slot: SlotRead): number => AREA.get(slot) ?? 0;

const rad = (deg: number) => (deg * Math.PI) / 180;

/** The circular mean of the outfit's hues, weighted by area × chroma; near-greys don't count. */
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

/** The area-weighted mean chroma. */
function meanChroma(items: readonly ThemeItem[]): number {
  let weight = 0;
  let sum = 0;
  for (const { slot, color } of items) {
    weight += areaOf(slot);
    sum += areaOf(slot) * color[1];
  }
  return weight > 0 ? sum / weight : 0;
}

const WHITE: Oklch = [1, 0, 0];
const BLACK: Oklch = [0, 0, 0];

/**
 * The candidate that contrasts most with `ground` (the first on a tie). On a mid grey none of the
 * near tones may reach 4.5:1; pure white or black then does, since one of them always clears about
 * 4.58:1 against any colour.
 */
function mostContrast(ground: Oklch, candidates: readonly Oklch[]): Oklch {
  const best = (list: readonly Oklch[]) =>
    list.reduce((a, b) => (contrastRatio(b, ground) > contrastRatio(a, ground) ? b : a));
  const pick = best(candidates);
  return contrastRatio(pick, ground) >= 4.5 ? pick : best([WHITE, BLACK]);
}

/**
 * The page lightness. It stays at the mode's usual value unless two or more blocks fall under 3:1
 * against it; then the band is scanned for the lightness that leaves the fewest under, the nearest
 * to the usual value on a tie. A scan, as in the design, because the count need not fall one way.
 */
function pageLightness(items: readonly ThemeItem[], mode: ColorMode, c: number, h: number): number {
  const { l, band } = PAGE[mode];
  const under = (x: number) =>
    items.filter((it) => contrastRatio(it.color, token([x, c, h])) < GUARD_MIN).length;
  if (under(l) < 2) return l;
  let best: { l: number; under: number } = { l, under: under(l) };
  for (let i = 0; i <= NUDGE_STEPS; i++) {
    const x = band[0] + (i * (band[1] - band[0])) / NUDGE_STEPS;
    const n = under(x);
    if (n < best.under || (n === best.under && Math.abs(x - l) < Math.abs(best.l - l))) {
      best = { l: x, under: n };
    }
  }
  return best.l;
}

/** The theme for these items in one mode. With no items, the neutral first-load theme. */
export function deriveTheme(items: readonly ThemeItem[], mode: ColorMode): Theme {
  const worn: readonly ThemeItem[] = items.length > 0 ? items : [{ slot: 'top', color: NEUTRAL }];
  const light = mode === 'light';
  const away = light ? 'darker' : 'lighter';
  const hue = outfitHue(worn);
  const page = PAGE[mode];

  const surfaceC = Math.min(0.015, meanChroma(worn) * 0.15);
  const surfaceL = pageLightness(worn, mode, surfaceC, hue);
  const surface = token([surfaceL, surfaceC, hue]);
  const raised = token([
    light ? Math.min(0.995, surfaceL + page.raise) : surfaceL + page.raise,
    surfaceC,
    hue,
  ]);
  const grounds = [surface, raised];
  const divider = token([surface[0] + (light ? -0.08 : 0.08), surfaceC, hue]);

  const panel = token([page.panel, Math.min(0.012, surface[1] * 1.2 + 0.004), hue]);
  const onPanelAway = light ? 'lighter' : 'darker';

  const text = solveOn(0.02, hue, grounds, AIM.text, away);

  // The outfit's most chromatic colour; the first one on a tie.
  const source = worn.reduce((a, b) => (b.color[1] > a.color[1] ? b : a)).color;
  let accent = token(source);
  if (grounds.some((g) => contrastRatio(accent, g) < AIM.control)) {
    accent = solveOn(source[1], source[2], grounds, AIM.control, away);
  }
  // The redesign's stage is the outfit card's tint (D50, D54); its accent sits only on the stage.
  const stage = token([page.stage, Math.min(0.012, 4 * surface[1]), hue]);
  const stageAway = light ? 'darker' : 'lighter';
  let stageAccent = token(source);
  if (contrastRatio(stageAccent, stage) < AIM.control) {
    stageAccent = solveOn(source[1], source[2], [stage], AIM.control, stageAway);
  }

  const ringLight = token([...FOCUS_TONES.light, hue]);
  const ringDark = token([...FOCUS_TONES.dark, hue]);
  const onAccent = mostContrast(accent, [
    surface,
    text,
    ringLight,
    token([...ON_ACCENT_DARK, hue]),
  ]);
  // The ring tone nearer the surface goes inside, so the outer one shows against the page.
  const [focusInner, focusOuter] =
    contrastRatio(ringLight, surface) < contrastRatio(ringDark, surface)
      ? [ringLight, ringDark]
      : [ringDark, ringLight];

  const outlines: Partial<Record<SlotRead, Outlines>> = {};
  for (const { slot, color } of worn) {
    if (items.length === 0) break;
    outlines[slot] = { panel: blockGuard(color, panel), page: blockGuard(color, ...grounds) };
  }

  return {
    mode,
    hue,
    nudged: surfaceL !== page.l,
    tokens: {
      surface,
      'surface-raised': raised,
      panel,
      divider,
      text,
      'text-muted': solveOn(0.018, hue, grounds, AIM.muted, away),
      'on-panel': solveOn(0.02, hue, [panel], AIM.text, onPanelAway),
      'on-panel-muted': solveOn(0.018, hue, [panel], AIM.muted, onPanelAway),
      border: solveOn(0.02, hue, grounds, AIM.control, away),
      accent,
      'accent-text': solveOn(Math.min(source[1], 0.12), source[2], grounds, AIM.accentText, away),
      'on-accent': onAccent,
      'focus-inner': focusInner,
      'focus-outer': focusOuter,
      stage,
      ink: fixed(INK[mode].ink),
      'ink-muted': fixed(INK[mode].muted),
      'stage-accent': stageAccent,
      'on-stage-accent': mostContrast(stageAccent, [ringLight, token([...ON_ACCENT_DARK, hue])]),
    },
    outlines,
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
