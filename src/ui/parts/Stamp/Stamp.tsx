import type { ReactNode } from 'react';
import { Icon } from '../../icons/Icon.tsx';
import styles from './Stamp.module.css';

export interface StampProps {
  children: ReactNode;
  /** `large` (34 px) by the figure on the stage; `small` (26 px) on cards. */
  size?: 'large' | 'small';
  /** `warn`: there is something to look at (canvas KV7). */
  tone?: 'plain' | 'warn';
}

/** The tilted label by the figure's shoulder: "Classic." or "Effortless." (canvas FD4, D85). Text, so it is read in place. */
export function Stamp({ children, size = 'large', tone = 'plain' }: StampProps) {
  return (
    <span className={styles.stamp} data-size={size} data-tone={tone}>
      {tone === 'warn' ? <Icon name="warning" size={22} weight={2.6} /> : null}
      {children}
    </span>
  );
}
