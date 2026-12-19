import { Icon } from '../../icons/Icon.tsx';
import styles from './Steps.module.css';

export interface StepsProps {
  steps: readonly string[];
  /** The index of the step on screen; those before it are done. */
  current: number;
  /** Names the list for screen readers: "Progress". */
  label?: string;
}

/** Where you are in the questions (canvas FD4): numbered circles joined by a line. */
export function Steps({ steps, current, label = 'Progress' }: StepsProps) {
  return (
    <ol className={styles.steps} aria-label={label}>
      {steps.map((name, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'next';
        return (
          <li
            key={name}
            className={styles.step}
            data-state={state}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className={styles.number} aria-hidden="true">
              {state === 'done' ? <Icon name="check" size={12} weight={3} /> : index + 1}
            </span>
            <span className={styles.name}>
              {name}
              {state === 'done' ? <span className={styles.hidden}> (done)</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
