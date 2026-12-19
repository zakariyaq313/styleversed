import type { ReactNode } from 'react';
import styles from './Stamp.module.css';

export interface StampProps {
  children: ReactNode;
  /** `large` (34 px) by the figure on the stage; `small` (26 px) on cards. */
  size?: 'large' | 'small';
}

/** The tilted label by the figure's shoulder: "Classic." (canvas FD4). Text, so it is read in place. */
export function Stamp({ children, size = 'large' }: StampProps) {
  return (
    <span className={styles.stamp} data-size={size}>
      {children}
    </span>
  );
}
