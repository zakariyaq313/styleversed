import type { ReactNode } from 'react';
import { RoundButton } from '../parts/RoundButton/RoundButton.tsx';
import { SheetHead } from '../parts/Sheet/Sheet.tsx';
import { usePhone } from '../usePhone.ts';
import styles from './Panel.module.css';

/**
 * The card a piece opens into, in place of the list: Back, its title, and what can be chosen. On
 * phones it's the sheet's contents, and Done leads back to the outfit (D81).
 */
export function Panel({
  title,
  back,
  onBack,
  onDone,
  children,
}: {
  title: string;
  /** Where Back goes: "Back to the pieces". */
  back: string;
  onBack: () => void;
  /** Phones: back to the outfit, when Back only goes one step. */
  onDone?: (() => void) | undefined;
  children: ReactNode;
}) {
  if (usePhone()) {
    return (
      <>
        <SheetHead
          title={title}
          back={onDone && { label: back, onBack }}
          done="Done"
          onDone={onDone ?? onBack}
        />
        {children}
      </>
    );
  }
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
