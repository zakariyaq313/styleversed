import type { ReactNode } from 'react';
import { Icon } from '../../icons/Icon.tsx';
import styles from './PieceFlag.module.css';

export interface PieceFlagProps {
  notes: readonly string[];
  /** One short note and one way, side by side. */
  inline?: boolean;
  /** The ways to settle it, as buttons. */
  children?: ReactNode;
}

/** What is wrong with a piece, under its row in the card, and what to do about it (canvas KV7, N7). */
export function PieceFlag({ notes, inline = false, children }: PieceFlagProps) {
  return (
    <div className={styles.flag} data-inline={inline || undefined}>
      {notes.map((note) => (
        <p key={note} className={styles.note}>
          <Icon name="warning" size={16} weight={2.6} />
          {note}
        </p>
      ))}
      {children ? <div className={styles.ways}>{children}</div> : null}
    </div>
  );
}
