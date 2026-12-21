import { useId, type ReactNode } from 'react';
import { Icon, type IconName } from '../../icons/Icon.tsx';
import { ChangingText } from '../ChangingText/ChangingText.tsx';
import { LinkButton } from '../LinkButton/LinkButton.tsx';
import styles from './Question.module.css';

export interface QuestionProps {
  /** "Weather". */
  name: string;
  /** What it holds, shown until it's answered: "Hot, mild, cold or rainy". */
  hint: string;
  icon: IconName;
  /** What was chosen, in words ("Cold"); null while the app decides. */
  answer: string | null;
  open: boolean;
  /** Several answers can be chosen, so it stays open until Done. */
  several?: boolean;
  /** "the look": completes "Clear …" for screen readers. With `onClear`, for a row that's answered. */
  clearLabel?: string;
  onToggle: () => void;
  onClear?: () => void;
  /** The answers, shown while it's open. */
  children: ReactNode;
}

/**
 * One optional question (D69): a row that says what it's about and opens only if the visitor
 * wants it. Answered, it shows the answer, filled in, with Clear. The whole row opens and closes it.
 */
export function Question({
  name,
  hint,
  icon,
  answer,
  open,
  several = false,
  clearLabel = '',
  onToggle,
  onClear,
  children,
}: QuestionProps) {
  const id = useId();
  return (
    <div className={styles.question} data-answered={answer ? true : undefined}>
      <div className={styles.head}>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={onToggle}
        >
          <span className={styles.disc} aria-hidden="true">
            <Icon name={icon} size={20} />
          </span>
          {answer ? (
            <span className={styles.text}>
              <span className={styles.sub}>{name}</span>
              <ChangingText className={styles.main} text={answer} />
            </span>
          ) : (
            <span className={styles.text}>
              <span className={styles.main}>{name}</span>
              <span className={styles.sub}>{hint}</span>
            </span>
          )}
        </button>
        {answer && onClear ? (
          <span className={styles.action}>
            <LinkButton label={`Clear ${clearLabel}`} onClick={onClear}>
              Clear
            </LinkButton>
          </span>
        ) : null}
        {open && several ? (
          <span className={styles.action}>
            <LinkButton onClick={onToggle}>Done</LinkButton>
          </span>
        ) : (
          <span className={styles.turn} data-open={open || undefined} aria-hidden="true">
            <Icon name="chevron" size={18} weight={2.2} />
          </span>
        )}
      </div>
      {open ? (
        <div id={id} className={styles.answers}>
          {children}
        </div>
      ) : null}
    </div>
  );
}
