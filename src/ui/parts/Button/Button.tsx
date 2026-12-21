import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../icons/Icon.tsx';
import styles from './Button.module.css';

export interface ButtonProps {
  children: ReactNode;
  /**
   * `main`: the ink pill, one per screen. `quiet`: the chip-coloured pill on the page (Save, Share).
   * `soft`: the same on a card, where the chip's colour wouldn't show.
   */
  variant?: 'main' | 'quiet' | 'soft';
  /** An icon before the label (Save's heart) or after it (Next's arrow). */
  icon?: IconName | undefined;
  iconEnd?: IconName | undefined;
  /**
   * Shown but not usable yet. It stays focusable and announced (aria-disabled), so a keyboard or
   * screen-reader user can still find it and learn why, as Continue did on the steps.
   */
  unavailable?: boolean;
  onClick?: (() => void) | undefined;
}

/** A pill button (canvas FD3). */
export function Button({
  children,
  variant = 'main',
  icon,
  iconEnd,
  unavailable = false,
  onClick,
}: ButtonProps) {
  return (
    <button
      type="button"
      className={styles.button}
      data-variant={variant}
      aria-disabled={unavailable || undefined}
      onClick={unavailable ? undefined : onClick}
    >
      {icon ? <Icon name={icon} size={18} weight={2.2} /> : null}
      {children}
      {iconEnd ? <Icon name={iconEnd} size={18} weight={2.4} /> : null}
    </button>
  );
}
