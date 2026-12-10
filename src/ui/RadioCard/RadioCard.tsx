import { useId, type ReactNode } from 'react';
import { Icon } from '../icons/Icon.tsx';
import styles from './RadioCard.module.css';

export interface RadioCardProps {
  /** The radio group's name: one per question. */
  name: string;
  value: string;
  checked: boolean;
  onSelect: (value: string) => void;
  title: string;
  description: string;
  /** The small mono line at the foot: an example, or the event's level. */
  footnote?: string;
  /** An icon in a tile above the title (path cards). */
  icon?: ReactNode;
  variant: 'path' | 'event' | 'wide';
}

/**
 * One answer on steps 1 and 2. A native radio inside a label, so a group gets arrow keys, one tab
 * stop and the right semantics for free; the card is the label. Selected = a 2 px inner ring and a
 * filled tick; keyboard focus adds the two-tone ring outside; hover only lifts the background.
 */
export function RadioCard({
  name,
  value,
  checked,
  onSelect,
  title,
  description,
  footnote,
  icon,
  variant,
}: RadioCardProps) {
  const id = useId();
  return (
    <label className={styles.card} data-variant={variant}>
      <input
        type="radio"
        className="visually-hidden"
        name={name}
        value={value}
        checked={checked}
        onChange={() => {
          onSelect(value);
        }}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-desc${footnote ? ` ${id}-foot` : ''}`}
      />
      <span className={styles.head}>
        {icon ? <span className={styles.iconTile}>{icon}</span> : null}
        <span id={`${id}-title`} className={styles.title}>
          {title}
        </span>
        {checked ? (
          <span className={styles.tick} aria-hidden="true">
            <Icon name="check" size={variant === 'path' ? 15 : 12} weight={2.8} />
          </span>
        ) : null}
      </span>
      <span id={`${id}-desc`} className={styles.description}>
        {description}
      </span>
      {footnote ? (
        <span id={`${id}-foot`} className={styles.footnote}>
          {footnote}
        </span>
      ) : null}
    </label>
  );
}
