import { Icon } from '../icons/Icon.tsx';
import type { ColorMode } from '../useColorMode.ts';
import { usePhone } from '../usePhone.ts';
import styles from './SiteHeader.module.css';

export interface SiteHeaderProps {
  /** The wordmark goes back to the landing. */
  onHome: () => void;
  /** A link shows once the screen it opens is built (D64). */
  onJudged?: () => void;
  onSaved?: () => void;
  /** The screen that's open, when it's one of the links. */
  current?: 'judged' | undefined;
  mode: ColorMode;
  onToggleMode: () => void;
}

/**
 * The top of every screen (canvas L4): the name, how outfits are judged, Saved, and
 * the switch between light and dark (D56), which shows where it goes: a moon in light, a sun in dark.
 * On phones it lies on the result's stage, and makes way while the sheet is up (D81).
 */
export function SiteHeader({
  onHome,
  onJudged,
  onSaved,
  current,
  mode,
  onToggleMode,
}: SiteHeaderProps) {
  const phone = usePhone();
  const other = mode === 'dark' ? 'light' : 'dark';
  return (
    <header className={styles.header} data-move="header">
      <button
        type="button"
        className={styles.wordmark}
        aria-label="StyleVersed, home"
        onClick={onHome}
      >
        StyleVersed
      </button>
      <nav aria-label="Site" className={styles.nav}>
        {onJudged ? (
          <button
            type="button"
            className={styles.link}
            aria-current={current === 'judged' ? 'page' : undefined}
            onClick={onJudged}
          >
            {phone ? 'How we judge' : 'How outfits are judged'}
          </button>
        ) : null}
        {onSaved ? (
          <button type="button" className={styles.link} onClick={onSaved}>
            Saved
          </button>
        ) : null}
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
