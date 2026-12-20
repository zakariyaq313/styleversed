import { useEffect, useRef } from 'react';
import { askOf, type Screen } from './state/flow.ts';
import { EXAMPLE_OUTFIT } from './state/landing.ts';
import { dropStoppedEngine, engineClient } from './ui/engine.ts';
import { How } from './ui/How/How.tsx';
import { Landing } from './ui/Landing/Landing.tsx';
import styles from './NextApp.module.css';
import { Pieces } from './ui/Pieces/Pieces.tsx';
import { Result } from './ui/Result/Result.tsx';
import { SiteHeader } from './ui/SiteHeader/SiteHeader.tsx';
import { useColorMode } from './ui/useColorMode.ts';
import { useFlow } from './ui/useFlow.ts';
import { useOutfitTheme } from './ui/useOutfitTheme.ts';
import { useRanking } from './ui/useRanking.ts';
import { Where } from './ui/Where/Where.tsx';

const TITLES: Record<Screen, string> = {
  landing: 'StyleVersed',
  pieces: 'What have you got? · StyleVersed',
  where: 'Where are you going? · StyleVersed',
  how: 'How do you like it? · StyleVersed',
  result: 'Your outfit · StyleVersed',
};

const STEPS = { suggest: ['Where', 'How'], complete: ['Your pieces', 'Where', 'How'] } as const;

/**
 * The redesign (D44–D56), built screen by screen beside App until the cutover (D49), when it
 * replaces it. So far: Suggest an outfit and Complete my outfit. What would
 * open an unbuilt screen isn't shown yet (D64).
 */
export function NextApp() {
  const { mode, toggle } = useColorMode();
  const [flow, act] = useFlow();
  const { screen } = flow;
  const steps = STEPS[flow.tool];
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
        mode={mode}
        onToggleMode={toggle}
      />
      {screen === 'landing' ? (
        <Landing
          onSuggest={() => {
            act({ type: 'suggest' });
          }}
          onComplete={() => {
            act({ type: 'complete' });
          }}
        />
      ) : null}
      {screen === 'pieces' ? (
        <Pieces
          pieces={flow.pieces}
          steps={steps}
          mode={mode}
          onPiece={(slot, piece) => {
            act({ type: 'piece', slot, piece });
          }}
          onBack={() => {
            act({ type: 'back' });
          }}
          onNext={() => {
            act({ type: 'next' });
          }}
        />
      ) : null}
      {screen === 'where' ? (
        <Where
          event={flow.event}
          time={flow.time}
          steps={steps}
          onBack={
            flow.tool === 'complete'
              ? () => {
                  act({ type: 'back' });
                }
              : undefined
          }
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
          steps={steps}
          ownJacket={!!flow.pieces.layer}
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
          onBuild={(slot, outfit) => {
            const piece = outfit[slot];
            if (piece) act({ type: 'build', slot, piece });
          }}
          onPieces={() => {
            act({ type: 'pieces' });
          }}
          onChange={() => {
            act({ type: 'back' });
          }}
        />
      ) : null}
    </div>
  );
}
