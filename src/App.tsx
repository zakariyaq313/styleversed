import { useEffect, useId, useReducer, useRef, useState } from 'react';
import {
  answersReducer,
  INITIAL_ANSWERS,
  stepView,
  type Answers,
  type PieceSlot,
  type StepId,
} from './state/answers.ts';
import { AppShell } from './ui/AppShell/AppShell.tsx';
import { EventStep } from './ui/EventStep/EventStep.tsx';
import { PathStep } from './ui/PathStep/PathStep.tsx';
import { PiecesStep } from './ui/PiecesStep/PiecesStep.tsx';
import { engineClient } from './ui/engine.ts';
import { CheckScreen } from './ui/ResultsScreen/CheckScreen.tsx';
import { ResultsScreen } from './ui/ResultsScreen/ResultsScreen.tsx';
import { StepShell } from './ui/StepShell/StepShell.tsx';
import { Toast } from './ui/Toast/Toast.tsx';
import { useColorMode } from './ui/useColorMode.ts';
import { useIsPhone } from './ui/useIsPhone.ts';

const notYet = () => undefined;

const QUESTIONS: Record<StepId, readonly [string, string]> = {
  path: ['What do you need today?', 'Three ways in. You can change your answers at any point.'],
  event: [
    'Where are you going?',
    'This sets how dressed-up the outfit should be. The small line under each shows the level we use.',
  ],
  pieces: [
    'What do you already have?',
    'Choose the pieces you own. Leave the rest on “Not decided” and we’ll suggest them.',
  ],
};
const CHECK_PIECES = [
  'What are you wearing?',
  'Fill in each piece and its colour. A jacket is optional.',
] as const;

/**
 * The guided start and the results: answers held in one reducer (src/state/answers.ts), ranking and
 * checking in the engine worker. The Lookbook and shortcuts buttons do nothing yet.
 */
export function App() {
  const { mode, toggle } = useColorMode();
  const phone = useIsPhone();
  const headingId = useId();
  const [answers, dispatch] = useReducer(answersReducer, INITIAL_ANSWERS);
  const view = stepView(answers);
  const results = answers.step === 'results';
  // Change on a piece of yours goes back to step 3 with that piece's colour picker open.
  const [opening, setOpening] = useState<PieceSlot | null>(null);
  const [resultNews, setResultNews] = useState('');
  /** A confirmation with an optional Undo (the answers to put back), on the screen it was raised on. */
  const [raised, setToast] = useState<{
    text: string;
    undo: Answers | null;
    screen: Answers['step'];
  } | null>(null);
  const toast = raised?.screen === answers.step ? raised : null;
  // Undo removes the toast that had focus: the suit's "Wear separate trousers" takes it back.
  const refocusSplit = useRef(false);
  useEffect(() => {
    if (!refocusSplit.current) return;
    refocusSplit.current = false;
    document.querySelector<HTMLElement>('[data-split-suit]')?.focus();
  });

  // Start the engine by step 2, so the first ranking doesn't pay for loading it (§7.12).
  const engineWanted = answers.step !== 'path';
  useEffect(() => {
    if (engineWanted) engineClient();
  }, [engineWanted]);
  const [question, sub] =
    view.step === 'pieces' && answers.path === 'check' ? CHECK_PIECES : QUESTIONS[view.step];
  const startOver = () => {
    dispatch({ type: 'start-over' });
  };

  return (
    <AppShell
      mode={mode}
      onToggleMode={toggle}
      lookbookCount={0}
      onOpenLookbook={notYet}
      onOpenShortcuts={notYet}
      onStartOver={startOver}
      announcement={
        results ? resultNews : `Step ${String(view.index)} of ${String(view.count)}: ${question}`
      }
    >
      {results && answers.path === 'check' ? (
        <CheckScreen
          client={engineClient()}
          answers={answers}
          phone={phone}
          onEvent={(event) => {
            dispatch({ type: 'event', event });
          }}
          onChange={(slot) => {
            setOpening(slot);
            dispatch({ type: 'back' });
          }}
          onAddJacket={() => {
            setOpening(null);
            dispatch({ type: 'jacket/add' });
            dispatch({ type: 'back' });
          }}
          onEditAnswers={() => {
            setOpening(null);
            dispatch({ type: 'back' });
          }}
          onStartOver={startOver}
          onAnswers={(next) => {
            dispatch({ type: 'restore', answers: next });
          }}
          onAnnounce={setResultNews}
        />
      ) : results ? (
        <ResultsScreen
          client={engineClient()}
          answers={answers}
          phone={phone}
          onStyle={(style) => {
            dispatch({ type: 'style', style });
          }}
          onEvent={(event) => {
            dispatch({ type: 'event', event });
          }}
          onChange={(slot) => {
            setOpening(slot);
            dispatch({ type: 'back' });
          }}
          onEditAnswers={() => {
            setOpening(null);
            dispatch({ type: 'back' });
          }}
          onStartOver={startOver}
          onAnnounce={setResultNews}
        />
      ) : (
        <StepShell
          headingId={headingId}
          step={view.index}
          of={view.count}
          question={question}
          sub={sub}
          nextLabel={view.nextLabel}
          nextNote={view.nextNote}
          canContinue={view.canContinue}
          onContinue={() => {
            setOpening(null);
            dispatch({ type: 'next' });
          }}
          {...(view.index > 1
            ? {
                onBack: () => {
                  dispatch({ type: 'back' });
                },
              }
            : {})}
        >
          {view.step === 'path' ? (
            <PathStep
              labelledBy={headingId}
              path={answers.path}
              onSelect={(path) => {
                dispatch({ type: 'path', path });
              }}
            />
          ) : null}
          {view.step === 'event' ? (
            <EventStep
              labelledBy={headingId}
              event={answers.event}
              onSelect={(event) => {
                dispatch({ type: 'event', event });
              }}
            />
          ) : null}
          {view.step === 'pieces' ? (
            <PiecesStep
              pieces={answers.pieces}
              opening={opening}
              need={answers.path === 'check'}
              jacket={answers.jacket}
              suit={view.suit}
              conflicts={view.conflicts}
              flagged={view.flagged}
              phone={phone}
              onGarment={(slot, garmentId) => {
                dispatch({ type: 'garment', slot, garmentId });
              }}
              onColor={(slot, color) => {
                dispatch({ type: 'color', slot, color });
              }}
              onAddJacket={() => {
                dispatch({ type: 'jacket/add' });
              }}
              onRemoveJacket={() => {
                dispatch({ type: 'jacket/remove' });
              }}
              onSplitSuit={() => {
                setToast({
                  text: 'Suit removed, so the trousers are yours to choose.',
                  undo: answers,
                  screen: answers.step,
                });
                dispatch({ type: 'suit/split' });
              }}
              onChangeEvent={() => {
                dispatch({ type: 'back' });
              }}
            />
          ) : null}
        </StepShell>
      )}
      {toast ? (
        <Toast
          text={toast.text}
          {...(toast.undo
            ? {
                onUndo: () => {
                  const before = toast.undo;
                  if (!before) return;
                  refocusSplit.current = true;
                  setToast(null);
                  dispatch({ type: 'restore', answers: before });
                },
              }
            : {})}
          onDismiss={() => {
            setToast(null);
          }}
        />
      ) : null}
    </AppShell>
  );
}
