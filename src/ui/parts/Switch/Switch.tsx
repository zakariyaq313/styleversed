import { useId } from 'react';
import styles from './Switch.module.css';

export interface SwitchProps {
  label: string;
  /** A line under the label. With it the row is plain, for a card that holds other settings too. */
  hint?: string;
  checked: boolean;
  unavailable?: boolean;
  onChange?: ((checked: boolean) => void) | undefined;
}

/** An on/off setting, its label and track in one target (canvas FD3; the shortcut sheet). */
export function Switch({ label, hint, checked, unavailable = false, onChange }: SwitchProps) {
  const id = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-disabled={unavailable || undefined}
      aria-labelledby={hint ? id : undefined}
      aria-describedby={hint ? `${id}-hint` : undefined}
      className={styles.row}
      data-plain={hint ? true : undefined}
      onClick={unavailable ? undefined : () => onChange?.(!checked)}
    >
      <span className={styles.text}>
        <span id={id} className={styles.label}>
          {label}
        </span>
        {hint ? (
          <span id={`${id}-hint`} className={styles.hint}>
            {hint}
          </span>
        ) : null}
      </span>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.knob} />
      </span>
    </button>
  );
}
