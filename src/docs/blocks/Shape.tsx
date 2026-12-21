import styles from './docs.module.css';

const CORNERS: readonly [string, string][] = [
  ['pill', 'Buttons, chips, search'],
  ['stage', 'The figure’s panel'],
  ['dialog', 'Dialogs'],
  ['card', 'Cards'],
  ['stamp', 'The stamp'],
  ['toast', 'Toasts'],
  ['note', 'Tells; focus around a colour tile'],
  ['key', 'Keys'],
];
const LIFTS: readonly [string, string][] = [
  ['float', 'Round buttons, tags on the figure'],
  ['toast', 'Toasts'],
  ['dialog', 'Dialogs, over the veil'],
];
const SPACE = [4, 8, 12, 16, 20, 24, 32, 48] as const;

/** Corners, lifts and space (D54, canvas FD5). */
export function Shape() {
  return (
    <div className={styles.shape} data-mode="light">
      <h3 className={styles.shapeTitle}>Corners</h3>
      <ul className={styles.shapeRow}>
        {CORNERS.map(([name, use]) => (
          <li key={name} className={styles.shapeItem}>
            <span className={styles.corner} style={{ borderRadius: `var(--corner-${name})` }} />
            <code className={styles.token}>--corner-{name}</code>
            <span className={styles.derivation}>{use}</span>
          </li>
        ))}
      </ul>
      <h3 className={styles.shapeTitle}>Lifts</h3>
      <ul className={styles.shapeRow}>
        {LIFTS.map(([name, use]) => (
          <li key={name} className={styles.shapeItem}>
            <span className={styles.lift} style={{ boxShadow: `var(--lift-${name})` }} />
            <code className={styles.token}>--lift-{name}</code>
            <span className={styles.derivation}>{use}</span>
          </li>
        ))}
      </ul>
      <h3 className={styles.shapeTitle}>Space</h3>
      <ul className={styles.shapeRow}>
        {SPACE.map((px) => (
          <li key={px} className={styles.shapeItem}>
            <span
              className={styles.space}
              style={{ width: `var(--space-${String(px)})`, height: `var(--space-${String(px)})` }}
            />
            <code className={styles.token}>--space-{px}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}
