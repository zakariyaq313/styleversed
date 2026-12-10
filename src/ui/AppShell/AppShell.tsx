import type { ReactNode } from 'react';
import type { ColorMode } from '../useColorMode.ts';
import { Icon } from '../icons/Icon.tsx';
import styles from './AppShell.module.css';

export interface AppShellProps {
  /** The theme in use; the toggle offers the other one. */
  mode: ColorMode;
  onToggleMode: () => void;
  /** Saved outfits, shown on the Lookbook button. */
  lookbookCount: number;
  onOpenLookbook: () => void;
  onOpenShortcuts: () => void;
  /** The wordmark goes back to the start. */
  onStartOver: () => void;
  /** Read out politely when it changes: each step's question, each new result (CLAUDE.md §9). */
  announcement?: string;
  /** The screen: a step or a result, each with its own <main>. */
  children: ReactNode;
}

/**
 * The frame around every screen: the top bar and a polite live region.
 * One DOM at every width; below 768 px the bar tightens, the shortcuts button goes (phones have no
 * keys to show), and the Lookbook count becomes a badge on the icon.
 */
export function AppShell({
  mode,
  onToggleMode,
  lookbookCount,
  onOpenLookbook,
  onOpenShortcuts,
  onStartOver,
  announcement = '',
  children,
}: AppShellProps) {
  const savedWords = lookbookCount === 1 ? ' saved outfit' : ' saved outfits';
  const other = mode === 'dark' ? 'light' : 'dark';

  return (
    <div className={styles.shell}>
      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>
      <header className={styles.bar}>
        <button
          type="button"
          className={styles.wordmark}
          aria-label="StyleVersed, start over"
          onClick={onStartOver}
        >
          Style<em>Versed</em>
        </button>
        <nav aria-label="App" className={styles.nav}>
          <button
            type="button"
            className={`${styles.round} ${styles.shortcuts}`}
            aria-label="Keyboard shortcuts"
            onClick={onOpenShortcuts}
          >
            ?
          </button>
          {/* The name is the visible text plus hidden words, so it contains what is seen (SC 2.5.3). */}
          <button type="button" className={styles.lookbook} onClick={onOpenLookbook}>
            <Icon name="lookbook" size={17} />
            <span className={styles.lookbookLabel}>Lookbook</span>{' '}
            <span className={styles.count}>{lookbookCount}</span>
            <span className="visually-hidden">{savedWords}</span>
          </button>
          <button
            type="button"
            className={styles.round}
            aria-label={`Switch to ${other} theme`}
            onClick={onToggleMode}
          >
            <Icon name={mode === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
        </nav>
      </header>
      {children}
    </div>
  );
}
