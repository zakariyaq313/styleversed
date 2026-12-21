import type { ReactNode, RefObject } from 'react';
import { useSwipe } from '../../swipe.ts';
import { Button } from '../Button/Button.tsx';
import { RoundButton } from '../RoundButton/RoundButton.tsx';
import styles from './Sheet.module.css';

export interface SheetProps {
  /** Pulled up: it takes up to two thirds of the phone and scrolls inside. */
  raised: boolean;
  /** Pulled up or down, or the handle pressed. */
  onRaise: (raised: boolean) => void;
  /** It comes up over the stage, which keeps its size; otherwise the stage makes room for it. */
  over?: boolean;
  /** What pressing the handle does: "Show the details". */
  handle: string;
  /** Around everything in it but the handle. */
  bodyRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}

/**
 * Phones: the sheet at the bottom of the screen, under a stage that fills the rest (D81). It is
 * pulled up and down by its handle, which is a button too, so nothing depends on a gesture.
 */
export function Sheet({ raised, onRaise, over = false, handle, bodyRef, children }: SheetProps) {
  const swipe = useSwipe((way) => {
    if (way === 'up' && !raised) onRaise(true);
    if (way === 'down' && raised) onRaise(false);
  });
  return (
    <section
      className={styles.sheet}
      data-raised={raised || undefined}
      data-over={over || undefined}
      data-move="sheet"
      aria-label="Details"
      {...swipe}
    >
      <button
        type="button"
        className={styles.handle}
        aria-label={handle}
        onClick={() => {
          onRaise(!raised);
        }}
      />
      <div ref={bodyRef} className={styles.body}>
        {children}
      </div>
    </section>
  );
}

export interface SheetHeadProps {
  title: string;
  /** Where the arrow before the title goes: "Back to our picks". */
  back?: { label: string; onBack: () => void } | undefined;
  /** "Done", or "Cancel" with nothing chosen. */
  done: string;
  onDone: () => void;
  /** A link beside Done: Remove. */
  children?: ReactNode;
}

/** The first line of a sheet that asks for a choice. It stays in view while the choices scroll. */
export function SheetHead({ title, back, done, onDone, children }: SheetHeadProps) {
  return (
    <div className={styles.head}>
      {back ? (
        <RoundButton label={back.label} direction="previous" tone="quiet" onClick={back.onBack} />
      ) : null}
      <h2 tabIndex={-1} data-panel-title className={styles.title}>
        {title}
      </h2>
      {children}
      <Button onClick={onDone}>{done}</Button>
    </div>
  );
}
