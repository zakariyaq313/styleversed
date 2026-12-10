import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  // Tokens change when the mode flips (data-mode) or the theme is rewritten (inline style).
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['style', 'data-mode'],
  });
  return () => {
    observer.disconnect();
  };
};

/** A theme token's current value on <html>, as written ("oklch(0.985 0 260)"). */
export const useToken = (name: string): string =>
  useSyncExternalStore(subscribe, () =>
    getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim(),
  );
