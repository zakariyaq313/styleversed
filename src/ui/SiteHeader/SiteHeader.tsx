import styles from './SiteHeader.module.css';

export interface SiteHeaderProps {
  /** The wordmark goes back to the landing. */
  onHome: () => void;
  onJudged: () => void;
  onSaved: () => void;
}

/** The top of every screen in the redesign (canvas L4): the name, how outfits are judged, Saved. */
export function SiteHeader({ onHome, onJudged, onSaved }: SiteHeaderProps) {
  return (
    <header className={styles.header}>
      <button
        type="button"
        className={styles.wordmark}
        aria-label="StyleVersed, home"
        onClick={onHome}
      >
        StyleVersed
      </button>
      <nav aria-label="Site" className={styles.nav}>
        <button type="button" className={styles.link} onClick={onJudged}>
          How outfits are judged
        </button>
        <button type="button" className={styles.link} onClick={onSaved}>
          Saved
        </button>
      </nav>
    </header>
  );
}
