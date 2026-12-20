import { useCallback, useEffect, useLayoutEffect, useState } from 'react';

export type ColorMode = 'light' | 'dark';

const DARK_QUERY = '(prefers-color-scheme: dark)';

function systemMode(): ColorMode {
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

/** The mode index.html set before the first paint, else the system's. */
function initialMode(): ColorMode {
  const set = document.documentElement.dataset['mode'];
  return set === 'dark' || set === 'light' ? set : systemMode();
}

/**
 * Light or dark, written as data-mode on <html> (tokens.css keys every colour role on it).
 * Follows the system until the visitor toggles; after that their choice holds for the visit.
 * Saving the choice between visits comes with prefs.v1 (CLAUDE.md §10).
 */
export function useColorMode(): { mode: ColorMode; toggle: () => void } {
  const [mode, setMode] = useState<ColorMode>(initialMode);
  const [chosen, setChosen] = useState(false);

  // With the render, so a fade between the modes pictures the new one.
  useLayoutEffect(() => {
    document.documentElement.dataset['mode'] = mode;
  }, [mode]);

  useEffect(() => {
    if (chosen) return;
    const query = window.matchMedia(DARK_QUERY);
    const follow = () => {
      setMode(systemMode());
    };
    query.addEventListener('change', follow);
    return () => {
      query.removeEventListener('change', follow);
    };
  }, [chosen]);

  const toggle = useCallback(() => {
    setChosen(true);
    setMode((m) => (m === 'dark' ? 'light' : 'dark'));
  }, []);

  return { mode, toggle };
}
