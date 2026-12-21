import type { ReactNode } from 'react';
import { Icon } from '../../icons/Icon.tsx';
import { ChangingText } from '../ChangingText/ChangingText.tsx';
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
  /** The name is a word about the slot, not a piece in it. */
  quiet?: boolean;
  /** What an empty slot says: "We’ll pick this", unless it's the visitor's to fill. */
  empty?: string | undefined;
  /** Opens it. Without this, a piece that's on is only shown (the verdict, canvas KV7). */
  onOpen?: (() => void) | undefined;
}

/**
 * One slot of the outfit (canvas FD4). Filled: the swatch, the slot and the piece, with a chevron to
 * change it. Empty: a plus, the slot, "We’ll pick this" and "Add yours". The whole row is one button.
 */
export function PieceRow({
  slot,
  piece,
  quiet = false,
  empty = 'We’ll pick this',
  onOpen,
}: PieceRowProps) {
  if (!piece) {
    return (
      <button type="button" className={styles.row} onClick={onOpen}>
        <span className={styles.add} aria-hidden="true">
          <Icon name="plus" size={18} weight={2} />
        </span>
        <span className={styles.text}>
          <span className={styles.main}>{slot}</span>
          <span className={styles.sub}>{empty}</span>
        </span>
        <span className={styles.action}>Add yours</span>
      </button>
    );
  }
  const face = (
    <>
      {piece.color ? (
        <span className={styles.swatch} style={{ background: piece.color }} />
      ) : (
        <span className={styles.add} aria-hidden="true">
          {onOpen ? <Icon name="plus" size={18} weight={2} /> : null}
        </span>
      )}
      <span className={styles.text}>
        <span className={styles.sub}>{slot}</span>
        <ChangingText className={quiet ? styles.quiet : styles.main} text={piece.name} />
      </span>
    </>
  );
  if (!onOpen) return <div className={styles.row}>{face}</div>;
  return (
    <button type="button" className={styles.row} onClick={onOpen}>
      {face}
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

export function PieceListItem({
  move,
  children,
}: {
  /** While the list moves: this row opens or closes (`fold`), or makes way for one that does. */
  move?: 'fold' | 'part';
  children: ReactNode;
}) {
  return (
    <li className={styles.item} data-move={move}>
      {children}
    </li>
  );
}
