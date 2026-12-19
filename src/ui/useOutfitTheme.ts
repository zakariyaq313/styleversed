import { useLayoutEffect } from 'react';
import type { ResolvedOutfit } from '../engine/resolve.ts';
import { applyTheme } from '../theme/applyTheme.ts';
import { themeFor, themeItems } from '../theme/deriveTheme.ts';
import type { ColorMode } from './useColorMode.ts';

/**
 * The page takes its colours from the outfit, or stays neutral without one. Written before the
 * browser paints, so a new outfit never flashes in the last one's colours.
 */
export function useOutfitTheme(outfit: ResolvedOutfit | null, mode: ColorMode): void {
  useLayoutEffect(() => {
    if (!outfit) return;
    return applyTheme(document.documentElement, themeFor(themeItems(outfit))[mode]);
  }, [outfit, mode]);
}
