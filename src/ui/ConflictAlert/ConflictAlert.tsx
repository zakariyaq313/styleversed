import type { Conflict } from '../../engine/conflicts.ts';
import styles from './ConflictAlert.module.css';

export interface ConflictAlertProps {
  conflicts: readonly Conflict[];
  /** Back to step 2. */
  onChangeEvent: () => void;
}

/**
 * Step 3's conflicts (CLAUDE.md §2.1, §7.9): one sentence each, with the way out. An alert, so it
 * is read out the moment a choice causes it; the rows it names carry a "!" and say so too.
 */
export function ConflictAlert({ conflicts, onChangeEvent }: ConflictAlertProps) {
  return (
    <div role="alert" className={styles.alert}>
      <span className={styles.mark} aria-hidden="true">
        !
      </span>
      <span className={styles.text}>
        <span className={styles.title}>Nothing fits these yet</span>
        {conflicts.map((c) => (
          <span key={c.text} className={styles.line}>
            {c.text}
          </span>
        ))}
        <span className={styles.muted}>Change one of the flagged pieces, or the event.</span>
      </span>
      <button type="button" className={styles.change} onClick={onChangeEvent}>
        Change the event
      </button>
    </div>
  );
}
