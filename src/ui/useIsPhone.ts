import { useSyncExternalStore } from 'react';

/** The design's phone breakpoint (CLAUDE.md §8.4): sheets instead of popovers below it. */
const PHONE = '(width < 768px)';

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
};

/** True below 768 px, kept in step with the window. */
export const useIsPhone = (): boolean =>
  useSyncExternalStore(subscribe, () => window.matchMedia(PHONE).matches);
