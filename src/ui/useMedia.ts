import { useSyncExternalStore } from 'react';

/** The design's breakpoints (CLAUDE.md §8.4): phones below 768 px, tablets up to 1280 px. */
export const PHONE = '(width < 768px)';
export const TABLET = '(768px <= width < 1280px)';

/** True while the media query matches, kept in step with the window. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => {
        list.removeEventListener('change', onChange);
      };
    },
    () => window.matchMedia(query).matches,
  );
}
