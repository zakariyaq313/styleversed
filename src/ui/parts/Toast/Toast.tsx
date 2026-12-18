import type { ReactNode } from 'react';
import { Icon } from '../../icons/Icon.tsx';
import styles from './Toast.module.css';

export interface ToastProps {
  /** What just happened: "Removed <b>High Contrast</b> for the office". */
  children: ReactNode;
  /** Shown as the pill when there is something to undo. */
  onUndo?: (() => void) | undefined;
  onDismiss: () => void;
}

/** A short note after an action, with Undo (canvas FD4). Placement is the screen's. */
export function Toast({ children, onUndo, onDismiss }: ToastProps) {
  return (
    <div className={styles.toast} role="status">
      <span className={styles.text}>{children}</span>
      {onUndo ? (
        <button type="button" className={styles.undo} onClick={onUndo}>
          Undo
        </button>
      ) : null}
      <button type="button" className={styles.dismiss} aria-label="Dismiss" onClick={onDismiss}>
        <Icon name="close" size={14} weight={2.6} />
      </button>
    </div>
  );
}
