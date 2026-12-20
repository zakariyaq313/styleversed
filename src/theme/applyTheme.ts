import { themeVars, type Theme } from './deriveTheme';

/** The part of an element this needs, so it is tested without a browser. */
export interface StyleTarget {
  style: {
    setProperty(name: string, value: string): void;
    removeProperty(name: string): string;
  };
}

/**
 * Writes a theme's tokens on an element as custom properties (CLAUDE.md §8.2), over the first-load
 * values in tokens.css. No component re-renders: the CSS that reads the tokens repaints. Returns
 * the undo, which puts the first-load values back.
 */
export function applyTheme(el: StyleTarget, theme: Theme): () => void {
  const vars = themeVars(theme);
  for (const [name, value] of Object.entries(vars)) el.style.setProperty(name, value);
  return () => {
    for (const name of Object.keys(vars)) el.style.removeProperty(name);
  };
}
