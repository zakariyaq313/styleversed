import type { ReactNode } from 'react';
import { Icon } from '../../icons/Icon.tsx';
import styles from './Chip.module.css';

export interface ChipProps {
  children: ReactNode;
  /** On: filled with ink and ticked, so the state never rests on colour alone. */
  pressed: boolean;
  unavailable?: boolean;
  onToggle?: (() => void) | undefined;
}

/** A toggle chip: a garment kind, a preference (canvas FD3). */
export function Chip({ children, pressed, unavailable = false, onToggle }: ChipProps) {
  return (
    <button
      type="button"
      className={styles.chip}
      aria-pressed={pressed}
      aria-disabled={unavailable || undefined}
      onClick={unavailable ? undefined : onToggle}
    >
      {children}
      {pressed ? <Icon name="check" size={13} weight={2.8} /> : null}
    </button>
  );
}
