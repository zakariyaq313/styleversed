import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import styles from './Sheet.module.css';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  /** Shown at the top and used as the dialog's name. */
  title: string;
  /** The header button's word: "Done" where choices stay open, "Close" for a list. */
  closeLabel?: string;
  children: ReactNode;
}

/**
 * A bottom sheet for phones (CLAUDE.md §8.4): a native modal <dialog>, so focus is trapped, the
 * page behind is inert, Escape closes it, and focus returns to what opened it. A tap on the scrim
 * closes it too.
 */
export function Sheet({ open, onClose, title, closeLabel = 'Done', children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  });

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      close.current();
    };
    // A click whose target is the dialog itself landed on the scrim, outside the panel.
    const onClick = (e: MouseEvent) => {
      if (e.target === dialog) close.current();
    };
    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('click', onClick);
    return () => {
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <dialog ref={ref} className={styles.sheet} aria-label={title}>
      <div className={styles.panel}>
        <span className={styles.grip} aria-hidden="true" />
        <div className={styles.header}>
          <span className={styles.title}>{title}</span>
          <button type="button" className={styles.done} onClick={onClose}>
            {closeLabel}
          </button>
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </dialog>
  );
}
