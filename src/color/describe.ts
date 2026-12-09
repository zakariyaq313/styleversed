/**
 * Plain words for any colour ("deep red", "pale blue"), from its OKLCH lightness, chroma and hue.
 * Names a colour the user picked themselves, where no library name applies (design v2.1,
 * `describe()` in the prototype). Coarse on purpose: a hint, not a measurement.
 */
import type { Oklch } from './convert';

function hueWord(L: number, C: number, H: number): string {
  if (H >= 345 || H < 20) return L > 0.75 ? 'pink' : 'red';
  if (H < 50) return L > 0.75 ? 'peach' : C < 0.09 && L < 0.6 ? 'brown' : 'red-orange';
  if (H < 75) return C < 0.09 && L < 0.7 ? 'brown' : L > 0.8 ? 'beige' : 'orange';
  if (H < 100)
    return L > 0.8 && C < 0.06 ? 'beige' : C < 0.07 && L < 0.65 ? 'olive brown' : 'yellow';
  if (H < 140) return L < 0.65 && C < 0.08 ? 'olive' : 'green';
  if (H < 190) return 'green';
  if (H < 220) return 'teal';
  if (H < 275) return 'blue';
  if (H < 320) return 'purple';
  return L > 0.7 ? 'pink' : 'plum';
}

function toneWord(L: number, C: number): string {
  if (C >= 0.15 && L > 0.5) return 'bright ';
  if (L > 0.85) return 'pale ';
  if (L > 0.7) return 'light ';
  if (L > 0.5) return '';
  return L > 0.35 ? 'deep ' : 'dark ';
}

export function describeColor([L, C, H]: Oklch): string {
  if (C < 0.03) {
    if (L > 0.92) return 'white';
    if (L > 0.75) return 'light grey';
    if (L > 0.5) return 'grey';
    return L > 0.3 ? 'dark grey' : 'black';
  }
  const hue = hueWord(L, C, H);
  // "olive" already says dark and muted; the prototype's words otherwise take a tone
  return hue === 'olive' && L > 0.5 ? hue : toneWord(L, C) + hue;
}
