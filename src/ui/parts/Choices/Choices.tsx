import { useId } from 'react';
import { Icon } from '../../icons/Icon.tsx';
import styles from './Choices.module.css';

export interface ChoicesProps<T extends string> {
  /** The question at the start of the row; it names the group. */
  label: string;
  /** `dots`: CSS colours shown before the label, for a group of colours. */
  options: readonly { value: T; label: string; dots?: readonly string[] }[];
  chosen: readonly T[];
  /** Any number of answers, as checkboxes; otherwise one, as radios. */
  several?: boolean;
  onChoose: (value: T) => void;
}

/**
 * A row of answers to one question, as chips (canvas S2f). The inputs are native and hidden in
 * their chips, so the keyboard and screen readers get the real thing. On a chosen colour group the
 * tick takes the dots' place: a chip never changes width, so choosing never rewraps the row.
 */
export function Choices<T extends string>({
  label,
  options,
  chosen,
  several = false,
  onChoose,
}: ChoicesProps<T>) {
  const id = useId();
  return (
    <div role={several ? 'group' : 'radiogroup'} aria-labelledby={id} className={styles.row}>
      <span id={id} className={styles.label}>
        {label}
      </span>
      <div className={styles.chips}>
        {options.map(({ value, label: name, dots }) => (
          <label key={value} className={styles.chip}>
            <input
              type={several ? 'checkbox' : 'radio'}
              className="visually-hidden"
              name={id}
              value={value}
              checked={chosen.includes(value)}
              onChange={() => {
                onChoose(value);
              }}
            />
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
          </label>
        ))}
      </div>
    </div>
  );
}
