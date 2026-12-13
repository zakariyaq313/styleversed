import { useLayoutEffect, useState, type CSSProperties } from 'react';
import { Icon } from '../icons/Icon.tsx';
import styles from './Toast.module.css';

export interface ToastProps {
  text: string;
  /** Puts back what the change took away; the toast then closes. */
  onUndo?: () => void;
  onDismiss: () => void;
}

/**
 * A short confirmation (CLAUDE.md §8.4): bottom left, full width on phones, with Undo and Dismiss.
 * It stays until dismissed or replaced, so there is no time limit to beat (WCAG 2.2.1). On a phone
 * it sits above the steps' sticky footer, so it never covers the focused button (2.4.11).
 */
export function Toast({ text, onUndo, onDismiss }: ToastProps) {
  const lift = useStickyFooterHeight();
  return (
    <div
      role="status"
      className={styles.toast}
      style={lift ? ({ '--toast-lift': `${String(lift)}px` } as CSSProperties) : undefined}
    >
      <span className={styles.text}>{text}</span>
      {onUndo ? (
        <button type="button" className={styles.undo} onClick={onUndo}>
          Undo
        </button>
      ) : null}
      <button type="button" aria-label="Dismiss" className={styles.dismiss} onClick={onDismiss}>
        <Icon name="close" size={13} weight={2.2} />
      </button>
    </div>
  );
}

/** The height of a footer marked `data-sticky-footer` while it is stuck to the bottom; else 0. */
function useStickyFooterHeight(): number {
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const footer = document.querySelector<HTMLElement>('[data-sticky-footer]');
    if (!footer) return;
    const measure = () => {
      setHeight(getComputedStyle(footer).position === 'sticky' ? footer.offsetHeight : 0);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(footer);
    return () => {
      observer.disconnect();
    };
  }, []);
  return height;
}
