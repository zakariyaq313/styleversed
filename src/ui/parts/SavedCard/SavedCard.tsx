import type { ReactNode } from 'react';
import styles from './SavedCard.module.css';

export interface SavedCardProps {
  /**
   * The figure, composed on the stage (`OutfitView` with `ground="stage"`), decorative here: the
   * button is named by the outfit's name and its meta line.
   */
  figure: ReactNode;
  /** The strategy name it was saved under ("Balanced Neutrals"). */
  name: string;
  /** Its colours outside in, as small dots; the figure's pieces are named elsewhere. */
  colors: readonly string[];
  /** Where and when: "Meeting friends · 16 Dec". */
  meta: string;
  onOpen: () => void;
}

/** One outfit in the Lookbook (canvas FD4): the figure on its stage, the name and when it was saved. */
export function SavedCard({ figure, name, colors, meta, onOpen }: SavedCardProps) {
  return (
    <button type="button" className={styles.card} onClick={onOpen}>
      <span className={styles.stage} data-on-stage aria-hidden="true">
        {figure}
      </span>
      <span className={styles.line}>
        <span className={styles.name}>{name}</span>
        <span className={styles.dots} aria-hidden="true">
          {colors.map((color, index) => (
            // The same colour may appear twice (a suit, a tonal outfit), so the index is the key.
            <span key={index} className={styles.dot} style={{ background: color }} />
          ))}
        </span>
      </span>
      <span className={styles.meta}>{meta}</span>
    </button>
  );
}
