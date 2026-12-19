import { Icon } from '../../icons/Icon.tsx';
import styles from './SearchField.module.css';

export interface SearchFieldProps {
  /** The accessible name, e.g. "Search colours for chinos". */
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

/** The colour search in the editor (canvas FD3): a pill with a magnifier. */
export function SearchField({ label, placeholder, value, onChange }: SearchFieldProps) {
  return (
    <label className={styles.field}>
      <Icon name="search" size={15} weight={2.2} className={styles.icon} />
      <input
        type="search"
        aria-label={label}
        className={styles.input}
        placeholder={placeholder}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </label>
  );
}
