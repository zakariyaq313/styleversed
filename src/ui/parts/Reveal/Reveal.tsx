import type { ReactNode } from 'react';
import styles from './Reveal.module.css';

/**
 * Opens and closes in place, growing to its content's own height. Closed, its content is hidden from
 * everyone, so the button that opens it needs only `aria-expanded` and `aria-controls`.
 */
export function Reveal({ id, open, children }: { id: string; open: boolean; children: ReactNode }) {
  return (
    <div id={id} className={styles.reveal} data-open={open || undefined}>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
