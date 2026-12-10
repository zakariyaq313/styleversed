import styles from './docs.module.css';

/** The two-tone focus ring, drawn statically on each kind of control, in both modes. */
export function FocusRing() {
  return (
    <div className={styles.modes}>
      {(['light', 'dark'] as const).map((mode) => (
        <div key={mode} data-mode={mode} className={styles.modePanel}>
          <span className={styles.modeName}>{mode}</span>
          <div className={styles.focusRow}>
            <span className={`${styles.demoPill} ${styles.demoFilled} ${styles.ringOn}`}>
              On a filled button
            </span>
            <span className={`${styles.demoPill} ${styles.ringOn}`}>On an outline button</span>
            <span className={`${styles.demoSwatch} ${styles.ringOn}`} />
          </div>
        </div>
      ))}
    </div>
  );
}
