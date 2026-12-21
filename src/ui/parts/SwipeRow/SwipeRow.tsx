import { useEffect, useRef, type ReactNode } from 'react';
import styles from './SwipeRow.module.css';

export interface SwipeRowProps {
  label: string;
  /** Changes with what's pressed, which is then brought into view. */
  chosen?: string | undefined;
  children: ReactNode;
}

/**
 * Chips that wrap, and on phones one row that scrolls sideways from edge to edge, so a long set
 * takes one line (D81).
 */
export function SwipeRow({ label, chosen, children }: SwipeRowProps) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current;
    const on = el?.querySelector('[aria-pressed="true"]')?.getBoundingClientRect();
    if (!el || !on) return;
    const box = el.getBoundingClientRect();
    const edge = 20;
    if (on.left < box.left + edge) el.scrollLeft += on.left - box.left - edge;
    else if (on.right > box.right - edge) el.scrollLeft += on.right - box.right + edge;
  }, [chosen]);
  return (
    <div ref={row} role="group" aria-label={label} className={styles.row}>
      {children}
    </div>
  );
}
