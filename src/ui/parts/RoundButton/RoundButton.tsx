import { Icon } from '../../icons/Icon.tsx';
import styles from './RoundButton.module.css';

export interface RoundButtonProps {
  /** The accessible name, e.g. "Next outfit". */
  label: string;
  direction: 'previous' | 'next';
  /**
   * `accent`: the outfit's stage accent (the next-outfit arrow); `plain`: a raised circle;
   * `quiet`: a smaller, flat one, for Back beside a title.
   */
  tone?: 'plain' | 'accent' | 'quiet';
  /** At the first outfit, Previous stays in place, dimmed, so nothing shifts. */
  unavailable?: boolean;
  onClick?: (() => void) | undefined;
}

/** The round arrow buttons on the stage (canvas FD3). */
export function RoundButton({
  label,
  direction,
  tone = 'plain',
  unavailable = false,
  onClick,
}: RoundButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={styles.round}
      data-tone={tone}
      aria-disabled={unavailable || undefined}
      onClick={unavailable ? undefined : onClick}
    >
      <Icon name={direction === 'next' ? 'chevron-right' : 'chevron-left'} size={20} weight={2.4} />
    </button>
  );
}
