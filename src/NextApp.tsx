import { EXAMPLE_OUTFIT } from './state/landing.ts';
import { Landing } from './ui/Landing/Landing.tsx';
import styles from './NextApp.module.css';
import { SiteHeader } from './ui/SiteHeader/SiteHeader.tsx';
import { useColorMode } from './ui/useColorMode.ts';
import { useOutfitTheme } from './ui/useOutfitTheme.ts';

const notYet = () => undefined;

/**
 * The redesign (D44–D55), built screen by screen beside App until the cutover (D49), when it
 * replaces it. So far: the landing. Its buttons do nothing until the screens they open are built.
 */
export function NextApp() {
  const { mode, toggle } = useColorMode();
  useOutfitTheme(EXAMPLE_OUTFIT, mode);
  return (
    <div className={styles.page}>
      <SiteHeader
        onHome={notYet}
        onJudged={notYet}
        onSaved={notYet}
        mode={mode}
        onToggleMode={toggle}
      />
      <Landing onSuggest={notYet} onComplete={notYet} onCheck={notYet} />
    </div>
  );
}
