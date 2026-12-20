import { useEffect, useRef } from 'react';
import { askOf, type Screen } from './state/flow.ts';
import { EXAMPLE_OUTFIT } from './state/landing.ts';
import { dropStoppedEngine, engineClient } from './ui/engine.ts';
import { How } from './ui/How/How.tsx';
import { Landing } from './ui/Landing/Landing.tsx';
import styles from './NextApp.module.css';
import { Result } from './ui/Result/Result.tsx';
import { SiteHeader } from './ui/SiteHeader/SiteHeader.tsx';
import { useColorMode } from './ui/useColorMode.ts';
import { useFlow } from './ui/useFlow.ts';
import { useOutfitTheme } from './ui/useOutfitTheme.ts';
import { useRanking } from './ui/useRanking.ts';
import { Where } from './ui/Where/Where.tsx';

const notYet = () => undefined;

const TITLES: Record<Screen, string> = {
  landing: 'StyleVersed',
  where: 'Where are you going? · StyleVersed',
  how: 'How do you like it? · StyleVersed',
  result: 'Your outfit · StyleVersed',
};

/**
 * The redesign (D44–D56), built screen by screen beside App until the cutover (D49), when it
 * replaces it. So far: the whole main path, Suggest an outfit. What opens an
 * unbuilt screen does nothing yet.
 */
export function NextApp() {
  const { mode, toggle } = useColorMode();
  const [flow, act] = useFlow();
  const { screen } = flow;
  // Started with the questions, so the first ranking doesn't pay for loading it (§7.12). Ranked as
  // How is answered, so the outfit is usually ready before it's asked for.
  const client = screen === 'landing' ? null : engineClient();
  const ranking = useRanking(
    client,
    screen === 'how' || screen === 'result' ? askOf(flow) : null,
    dropStoppedEngine,
  );
  // Neutral until there is an outfit on screen to take the colours from; the result sets its own.
  useOutfitTheme(screen === 'landing' ? EXAMPLE_OUTFIT : null, mode);

  const page = useRef<HTMLDivElement>(null);
  const shown = useRef(screen);
  useEffect(() => {
    document.title = TITLES[screen];
    if (shown.current === screen) return;
    shown.current = screen;
    // The control that opened the screen is gone, so focus carries on from the new heading.
    window.scrollTo(0, 0);
    page.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [screen]);

  return (
    <div ref={page} className={styles.page}>
      <SiteHeader
        onHome={() => {
          act({ type: 'home' });
        }}
        onJudged={notYet}
        onSaved={notYet}
        mode={mode}
        onToggleMode={toggle}
      />
      {screen === 'landing' ? (
        <Landing
          onSuggest={() => {
            act({ type: 'suggest' });
          }}
          onComplete={notYet}
          onCheck={notYet}
        />
      ) : null}
      {screen === 'where' ? (
        <Where
          event={flow.event}
          time={flow.time}
          onEvent={(event) => {
            act({ type: 'event', event });
          }}
          onTime={(time) => {
            act({ type: 'time', time });
          }}
          onNext={() => {
            act({ type: 'next' });
          }}
          onAnywhere={() => {
            act({ type: 'anywhere' });
          }}
        />
      ) : null}
      {screen === 'how' && flow.event ? (
        <How
          event={flow.event}
          time={flow.time}
          how={flow.how}
          onChange={(change) => {
            act({ type: 'how', change });
          }}
          onBack={() => {
            act({ type: 'back' });
          }}
          onSuggest={() => {
            act({ type: 'result' });
          }}
        />
      ) : null}
      {screen === 'result' && client ? (
        <Result
          client={client}
          ranking={ranking}
          flow={flow}
          mode={mode}
          onOutfit={(outfit) => {
            act({ type: 'outfit', outfit });
          }}
          onChange={() => {
            act({ type: 'back' });
          }}
        />
      ) : null}
    </div>
  );
}
