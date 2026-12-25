import { useEffect, useRef, useState } from 'react';
import type { SlotRead } from './engine/rules.ts';
import { resolve } from './engine/resolve.ts';
import { askOf, contextOf, type Screen, type Tool } from './state/flow.ts';
import { EXAMPLE_OUTFIT } from './state/landing.ts';
import { wornIds } from './state/pieces.ts';
import { dropStoppedEngine, engineClient } from './ui/engine.ts';
import { How } from './ui/How/How.tsx';
import { Judged } from './ui/Judged/Judged.tsx';
import { Landing } from './ui/Landing/Landing.tsx';
import styles from './App.module.css';
import { move } from './ui/motion.ts';
import { Pieces } from './ui/Pieces/Pieces.tsx';
import { Result } from './ui/Result/Result.tsx';
import { SiteHeader } from './ui/SiteHeader/SiteHeader.tsx';
import { useColorMode } from './ui/useColorMode.ts';
import { useDrawnAhead } from './ui/useDrawnAhead.ts';
import { useFlow } from './ui/useFlow.ts';
import { useOutfitTheme } from './ui/useOutfitTheme.ts';
import { useRanking } from './ui/useRanking.ts';
import { Verdict } from './ui/Verdict/Verdict.tsx';
import { Where } from './ui/Where/Where.tsx';

const TITLES: Record<Screen, string> = {
  landing: 'SuitTheDay',
  pieces: 'What have you got? · SuitTheDay',
  where: 'Where are you going? · SuitTheDay',
  how: 'How do you like it? · SuitTheDay',
  result: 'Your outfit · SuitTheDay',
  judged: 'How outfits are judged · SuitTheDay',
};

const CHECK_TITLES: Partial<Record<Screen, string>> = {
  pieces: 'What are you wearing? · SuitTheDay',
  result: 'Your outfit, checked · SuitTheDay',
};

const STEPS: Record<Tool, readonly string[]> = {
  suggest: ['Where', 'How'],
  complete: ['Your pieces', 'Where', 'How'],
  check: ['Your outfit', 'Where'],
};

/**
 * The app: Suggest an outfit, the two tools beside it, and How outfits are judged (CLAUDE.md §2).
 * Which screen is open and every answer live in one flow (state/flow.ts), kept in the address.
 */
export function App() {
  const { mode, toggle } = useColorMode();
  const [flow, act] = useFlow();
  const { screen, tool } = flow;
  const steps = STEPS[tool];
  /** The piece to open on the way back to the pieces: "Change them", on a verdict. */
  const [openSlot, setOpenSlot] = useState<SlotRead | null>(null);
  // Started with the questions, so the first ranking doesn't pay for loading it (§7.12). Ranked as
  // How is answered, so the outfit is usually ready before it's asked for.
  // How outfits are judged has no questions of its own, but its options change the outfit.
  const judged = screen === 'judged';
  const client = screen === 'landing' || (judged && !flow.event) ? null : engineClient();
  const ranks = screen === 'how' || screen === 'result' || judged;
  const ranking = useRanking(client, ranks ? askOf(flow) : null, {
    onRetry: dropStoppedEngine,
    onScreen: screen === 'result',
  });
  // The outfit that comes up if nothing else is answered, so its photos are here when it does.
  const best = screen === 'how' && !ranking.busy ? ranking.latest?.reply.picks[0] : undefined;
  useDrawnAhead(best ? [resolve(best.ids)] : [], null);
  // Neutral until there is an outfit on screen to take the colours from; the result sets its own.
  useOutfitTheme(screen === 'landing' ? EXAMPLE_OUTFIT : null, mode);

  const page = useRef<HTMLDivElement>(null);
  const shown = useRef(screen);
  useEffect(() => {
    document.title = (tool === 'check' ? CHECK_TITLES[screen] : undefined) ?? TITLES[screen];
    if (shown.current === screen) return;
    shown.current = screen;
    // The control that opened the screen is gone, so focus carries on from the new heading.
    window.scrollTo(0, 0);
    page.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [screen, tool]);

  const outfit = tool === 'check' ? wornIds(flow.pieces) : null;
  const ctx = contextOf(flow);
  const openJudged = () => {
    act({ type: 'judged' });
  };

  return (
    <div ref={page} className={styles.page}>
      <SiteHeader
        onHome={() => {
          act({ type: 'home' });
        }}
        onJudged={openJudged}
        current={judged ? 'judged' : undefined}
        mode={mode}
        onToggleMode={() => {
          move('mode', toggle);
        }}
      />
      {screen === 'landing' ? (
        <Landing
          mode={mode}
          onSuggest={() => {
            act({ type: 'suggest' });
          }}
          onExample={(event) => {
            act({ type: 'example', event });
          }}
          onComplete={() => {
            setOpenSlot(null);
            act({ type: 'complete' });
          }}
          onCheck={() => {
            setOpenSlot(null);
            act({ type: 'check' });
          }}
        />
      ) : null}
      {screen === 'pieces' && tool !== 'suggest' ? (
        <Pieces
          key={tool}
          tool={tool}
          start={openSlot}
          onCheck={() => {
            act({ type: 'checkThese' });
          }}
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
            setOpenSlot(null);
            act({ type: 'next' });
          }}
        />
      ) : null}
      {screen === 'where' ? (
        <Where
          event={flow.event}
          time={flow.time}
          steps={steps}
          check={tool === 'check'}
          onBack={
            tool === 'suggest'
              ? undefined
              : () => {
                  act({ type: 'back' });
                }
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
      {screen === 'result' && client && outfit && ctx ? (
        <Verdict
          client={client}
          flow={flow}
          outfit={outfit}
          ctx={ctx}
          mode={mode}
          onWear={(pieces) => {
            act({ type: 'wear', pieces });
          }}
          onPiece={(slot) => {
            setOpenSlot(slot);
            act({ type: 'pieces' });
          }}
          onEvent={(event) => {
            act({ type: 'event', event });
          }}
          onChange={() => {
            act({ type: 'back' });
          }}
          onRetry={ranking.retry}
        />
      ) : null}
      {judged ? (
        <Judged
          style={flow.style}
          onStyle={(change) => {
            act({ type: 'style', change });
          }}
          onBack={() => {
            act({ type: 'back' });
          }}
        />
      ) : null}
      {screen === 'result' && client && tool !== 'check' ? (
        <Result
          onJudged={openJudged}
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
          onPiece={(slot) => {
            setOpenSlot(slot);
            act({ type: 'pieces' });
          }}
          onWear={(pieces) => {
            act({ type: 'wear', pieces });
          }}
          onEvent={(event) => {
            act({ type: 'event', event });
          }}
          onChange={() => {
            act({ type: 'back' });
          }}
        />
      ) : null}
    </div>
  );
}
