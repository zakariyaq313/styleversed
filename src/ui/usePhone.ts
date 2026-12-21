import { useSyncExternalStore } from 'react';

/** The width the phone layouts stop at (D81); the stylesheets use the same one. */
const PHONE = '(max-width: 767px)';

const subscribe = (changed: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener('change', changed);
  return () => {
    query.removeEventListener('change', changed);
  };
};

/** Whether the window is a phone's. Only for where a phone has other parts, not just other sizes. */
export const usePhone = (): boolean =>
  useSyncExternalStore(subscribe, () => window.matchMedia(PHONE).matches);
