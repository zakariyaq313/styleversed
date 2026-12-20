import type { ReactNode } from 'react';
import { RoundButton } from '../parts/RoundButton/RoundButton.tsx';
import styles from './Panel.module.css';

/** The card a piece opens into, in place of the list: Back, its title, and what can be chosen. */
export function Panel({
  title,
  back,
  onBack,
  children,
}: {
  title: string;
  /** Where Back goes: "Back to the pieces". */
  back: string;
  onBack: () => void;
  children: ReactNode;
}) {
  return (
    <div className={styles.panel}>
      <div className={styles.head}>
        <RoundButton label={back} direction="previous" tone="quiet" onClick={onBack} />
        <h2 tabIndex={-1} data-panel-title className={styles.title}>
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}
