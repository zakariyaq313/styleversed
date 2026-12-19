import styles from './Switch.module.css';

export interface SwitchProps {
  label: string;
  checked: boolean;
  unavailable?: boolean;
  onChange?: ((checked: boolean) => void) | undefined;
}

/** An on/off setting, its label and track in one target (canvas FD3; the shortcut sheet). */
export function Switch({ label, checked, unavailable = false, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-disabled={unavailable || undefined}
      className={styles.row}
      onClick={unavailable ? undefined : () => onChange?.(!checked)}
    >
      <span>{label}</span>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.knob} />
      </span>
    </button>
  );
}
