import styles from './Keys.module.css';

export interface KeysProps {
  /** The keys pressed together: ["Shift", "S"]. */
  keys: readonly string[];
  /** What they do: "Copy the link". */
  action: string;
}

/** A keyboard shortcut and what it does, for the shortcut sheet (canvas FD4). */
export function Keys({ keys, action }: KeysProps) {
  return (
    <span className={styles.keys}>
      <kbd className={styles.combo}>
        {keys.map((key, index) => (
          <span key={key}>
            {index > 0 ? <span className={styles.plus}>+</span> : null}
            <kbd className={styles.key}>{key}</kbd>
          </span>
        ))}
      </kbd>
      <span className={styles.action}>{action}</span>
    </span>
  );
}
