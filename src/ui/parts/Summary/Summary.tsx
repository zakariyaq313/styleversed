import { Icon } from '../../icons/Icon.tsx';
import styles from './Summary.module.css';

export interface SummaryProps {
  /** What was asked, already joined: "Meeting friends", "For meeting friends · Rugged · no greens". */
  text: string;
  onChange: () => void;
}

/**
 * Where and how, in one line above the result (canvas FD4), with Change to go back to the answers.
 * The whole line is the button, named by what it shows ("Meeting friends Change"), so a voice
 * user can say what they see (SC 2.5.3).
 */
export function Summary({ text, onChange }: SummaryProps) {
  return (
    <button
      type="button"
      className={styles.summary}

      onClick={onChange}
    >
      <span className={styles.icon} aria-hidden="true">
        <Icon name="sliders" size={17} weight={2.2} />
      </span>
      <span>{text}</span>
      <span className={styles.dot} aria-hidden="true">
        ·
      </span>
      <span className={styles.change}>Change</span>
    </button>
  );
}
