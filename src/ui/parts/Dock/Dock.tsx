import type { ReactNode } from 'react';
import styles from './Dock.module.css';

/**
 * Phones: the bar at the bottom that holds a screen's main button, in reach of the thumb whatever is
 * scrolled (D81). The last thing in a `main` that is a column with the page's side margins.
 */
export function Dock({ children }: { children: ReactNode }) {
  return <div className={styles.dock}>{children}</div>;
}
