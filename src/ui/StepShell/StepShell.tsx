import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icon } from '../icons/Icon.tsx';
import styles from './StepShell.module.css';

export interface StepShellProps {
  /** 1-based. */
  step: number;
  /** Two on the whole-outfit path, three otherwise. */
  of: number;
  question: string;
  sub?: string;
  /** Omitted on the first step. */
  onBack?: () => void;
  /** Says what happens next: "Continue", "Show outfits", "Check my outfit". */
  nextLabel: string;
  /** The line beside Continue: what is missing, or what will be suggested. */
  nextNote?: string;
  /** Until the step is answered, Continue is aria-disabled (it stays focusable) and does nothing. */
  canContinue: boolean;
  onContinue: () => void;
  /** The question's id, when the answers need it for their name; generated otherwise. */
  headingId?: string;
  /** The step's answers. */
  children?: ReactNode;
}

/**
 * One full-screen step: progress, the question, its answers, and Back and Continue.
 * On phones the footer sticks to the bottom of the screen.
 */
export function StepShell({
  step,
  of,
  question,
  sub,
  onBack,
  nextLabel,
  nextNote = '',
  canContinue,
  onContinue,
  headingId: givenId,
  children,
}: StepShellProps) {
  const generatedId = useId();
  const headingId = givenId ?? generatedId;
  const heading = useRef<HTMLHeadingElement>(null);

  // A new step whose control took focus with it ("Change the event") hands focus to the question,
  // so keyboard and screen-reader users carry on from the question, not the top of the page.
  const shown = useRef(question);
  useEffect(() => {
    if (shown.current === question) return;
    shown.current = question;
    if (document.activeElement === document.body) heading.current?.focus();
  }, [question]);

  return (
    <main className={styles.step} aria-labelledby={headingId}>
      <div className={styles.body}>
        <div className={styles.progress}>
          <span className={styles.stepText}>
            Step {step} of {of}
          </span>
          <span className={styles.bars} aria-hidden="true">
            {Array.from({ length: of }, (_, i) => (
              <span key={i} className={styles.bar} data-done={i < step} />
            ))}
          </span>
        </div>
        <div className={styles.heading}>
          <h1 id={headingId} ref={heading} tabIndex={-1} className={styles.question}>
            {question}
          </h1>
          {sub ? <p className={styles.sub}>{sub}</p> : null}
        </div>
        {children}
      </div>
      <div className={styles.footer} data-sticky-footer>
        {onBack ? (
          <button type="button" className={styles.back} onClick={onBack}>
            <Icon name="arrow-left" size={16} weight={2} />
            <span className={styles.backLabel}>Back</span>
          </button>
        ) : null}
        <span className={styles.note} role="status">
          {nextNote}
        </span>
        <button
          type="button"
          className={styles.next}
          aria-disabled={!canContinue}
          onClick={() => {
            if (canContinue) onContinue();
          }}
        >
          {nextLabel}
          <Icon name="arrow-right" size={16} weight={2} />
        </button>
      </div>
    </main>
  );
}
