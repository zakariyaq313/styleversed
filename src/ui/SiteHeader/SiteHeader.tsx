import { Icon } from '../icons/Icon.tsx';
import type { ColorMode } from '../useColorMode.ts';
import styles from './SiteHeader.module.css';

export interface SiteHeaderProps {
  /** The wordmark goes back to the landing. */
  onHome: () => void;
  onJudged: () => void;
  onSaved: () => void;
  mode: ColorMode;
  onToggleMode: () => void;
}

/**
 * The top of every screen in the redesign (canvas L4): the name, how outfits are judged, Saved, and
 * the switch between light and dark (D56), which shows where it goes: a moon in light, a sun in dark.
 */
export function SiteHeader({ onHome, onJudged, onSaved, mode, onToggleMode }: SiteHeaderProps) {
  const other = mode === 'dark' ? 'light' : 'dark';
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
        <button
          type="button"
          className={styles.mode}
          aria-label={`Switch to ${other} theme`}
          onClick={onToggleMode}
        >
          <Icon name={mode === 'dark' ? 'sun' : 'moon'} size={20} weight={2} />
        </button>
      </nav>
    </header>
  );
}
