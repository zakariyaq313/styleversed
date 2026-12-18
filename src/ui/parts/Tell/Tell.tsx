import styles from './Tell.module.css';

export interface TellProps {
  /** The plain name ("Chinos"), the precise term ("Cotton chinos") and the tell itself. */
  name: string;
  term: string;
  tell: string;
}

/** One line on telling a garment from its look-alikes (D28, D34; canvas FD4). */
export function Tell({ name, term, tell }: TellProps) {
  return (
    <p className={styles.tell}>
      <b>{name}</b> <span className={styles.term}>· {term}</span> · {tell}
    </p>
  );
}
