import type { ReactNode } from 'react';
import { Icon } from '../../icons/Icon.tsx';
import styles from './PieceRow.module.css';

export interface PieceRowProps {
  /** The slot: "Jacket", "Top", "Bottom", "Shoes". */
  slot: string;
  /** A piece you are wearing: its colour, then its name ("Olive soft blazer"). None: the app picks. */
  piece?:
    | {
        name: string;
        /** null: nothing is worn there, on purpose ("No jacket"). */
        color: string | null;
      }
    | undefined;
  onOpen: () => void;
}

/**
 * One slot of the outfit (canvas FD4). Filled: the swatch, the slot and the piece, with a chevron to
 * change it. Empty: a plus, the slot, "We’ll pick this" and "Add yours". The whole row is one button.
 */
export function PieceRow({ slot, piece, onOpen }: PieceRowProps) {
  if (!piece) {
    return (
      <button type="button" className={styles.row} onClick={onOpen}>
        <span className={styles.add} aria-hidden="true">
          <Icon name="plus" size={18} weight={2} />
        </span>
        <span className={styles.text}>
          <span className={styles.main}>{slot}</span>
          <span className={styles.sub}>We’ll pick this</span>
        </span>
        <span className={styles.action}>Add yours</span>
      </button>
    );
  }
  return (
    <button type="button" className={styles.row} onClick={onOpen}>
      {piece.color ? (
        <span className={styles.swatch} style={{ background: piece.color }} />
      ) : (
        <span className={styles.add} aria-hidden="true">
          <Icon name="plus" size={18} weight={2} />
        </span>
      )}
      <span className={styles.text}>
        <span className={styles.sub}>{slot}</span>
        <span className={styles.main}>{piece.name}</span>
      </span>
      <Icon name="chevron-right" size={20} weight={2.4} />
    </button>
  );
}

/** The card the rows sit in, a line between each. */
export function PieceList({ children, label }: { children: ReactNode; label: string }) {
  return (
    <ul className={styles.list} aria-label={label}>
      {children}
    </ul>
  );
}

export function PieceListItem({ children }: { children: ReactNode }) {
  return <li className={styles.item}>{children}</li>;
}
