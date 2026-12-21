import type { ReactNode } from 'react';
import styles from './LinkButton.module.css';

export interface LinkButtonProps {
  children: ReactNode;
  /** A fuller name where the words alone are ambiguous ("Clear the look"); it starts with them. */
  label?: string;
  onClick: () => void;
}

/**
 * An action that reads as a link: "Change", "Why this works" (canvas FD3). It is a button because
 * it acts on the page rather than going somewhere. When it can't be used, it isn't shown.
 */
export function LinkButton({ children, label, onClick }: LinkButtonProps) {
  return (
    <button type="button" className={styles.link} aria-label={label} onClick={onClick}>
      {children}
    </button>
  );
}
