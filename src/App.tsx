import { useId, useReducer } from 'react';
import { answersReducer, INITIAL_ANSWERS, stepView, type StepId } from './state/answers.ts';
import { AppShell } from './ui/AppShell/AppShell.tsx';
import { EventStep } from './ui/EventStep/EventStep.tsx';
import { PathStep } from './ui/PathStep/PathStep.tsx';
import { PiecesStep } from './ui/PiecesStep/PiecesStep.tsx';
import { StepShell } from './ui/StepShell/StepShell.tsx';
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
 * The guided start: three steps held in one reducer (src/state/answers.ts). Results arrive in
 * session 13; until then, Continue on the last step does nothing, and neither do the Lookbook and
 * shortcuts buttons.
 */
export function App() {
  const { mode, toggle } = useColorMode();
  const phone = useIsPhone();
  const headingId = useId();
  const [answers, dispatch] = useReducer(answersReducer, INITIAL_ANSWERS);
  const view = stepView(answers);
  const [question, sub] =
    view.step === 'pieces' && answers.path === 'check' ? CHECK_PIECES : QUESTIONS[view.step];
  const last = view.index === view.count;

  return (
    <AppShell
      mode={mode}
      onToggleMode={toggle}
      lookbookCount={0}
      onOpenLookbook={notYet}
      onOpenShortcuts={notYet}
      onStartOver={() => {
        dispatch({ type: 'start-over' });
      }}
      announcement={`Step ${String(view.index)} of ${String(view.count)}: ${question}`}
    >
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
          // The results screen is session 13.
          if (!last) dispatch({ type: 'next' });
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
              dispatch({ type: 'suit/split' });
            }}
            onChangeEvent={() => {
              dispatch({ type: 'back' });
            }}
          />
        ) : null}
      </StepShell>
    </AppShell>
  );
}
