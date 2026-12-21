import { Icon } from '../../icons/Icon.tsx';
import { SwipeRow } from '../SwipeRow/SwipeRow.tsx';
import styles from './Choices.module.css';

export interface ChoicesProps<T extends string> {
  /** Names the group for screen readers; the row it sits in shows the question. */
  label: string;
  /** `dots`: CSS colours shown before the label, for a group of colours. `count`: how many it holds. */
  options: readonly { value: T; label: string; dots?: readonly string[]; count?: number }[];
  chosen: readonly T[];
  /** Called with the chip pressed, chosen or not: the caller decides what a second press does. */
  onChoose: (value: T) => void;
  /** On phones, one row to swipe instead of several lines (D81). */
  row?: boolean;
}

/**
 * The answers to one question, as chips that press and let go (D69): nothing needs choosing, so
 * every chip is a toggle button, and a chosen one is let go by pressing it again. On a chosen colour
 * group the tick takes the dots' place: a chip never changes width, so choosing never rewraps them.
 */
export function Choices<T extends string>({
  label,
  options,
  chosen,
  onChoose,
  row = false,
}: ChoicesProps<T>) {
  const chips = options.map(({ value, label: name, dots, count }) => (
    <button
      key={value}
      type="button"
      className={styles.chip}
      aria-pressed={chosen.includes(value)}
      onClick={() => {
        onChoose(value);
      }}
    >
      {dots ? (
        <span className={styles.dots} aria-hidden="true">
          {dots.map((dot) => (
            <span key={dot} className={styles.dot} style={{ background: dot }} />
          ))}
          <span className={styles.tick} data-enter="pop">
            <Icon name="check" size={15} weight={2.8} />
          </span>
        </span>
      ) : null}
      {name}
      {count === undefined ? null : <span className={styles.count}>{count}</span>}
    </button>
  ));
  if (row) {
    return (
      <SwipeRow label={label} chosen={chosen.join()}>
        {chips}
      </SwipeRow>
    );
  }
  return (
    <div role="group" aria-label={label} className={styles.chips}>
      {chips}
    </div>
  );
}
