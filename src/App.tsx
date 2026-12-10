import { AppShell } from './ui/AppShell/AppShell.tsx';
import { StepShell } from './ui/StepShell/StepShell.tsx';
import { useColorMode } from './ui/useColorMode.ts';

const notYet = () => undefined;

/**
 * The app shell with the first step's frame. The path cards, the other steps, the store and the
 * Lookbook arrive in the following sessions (CLAUDE.md §13); until then their buttons do nothing.
 */
export function App() {
  const { mode, toggle } = useColorMode();

  return (
    <AppShell
      mode={mode}
      onToggleMode={toggle}
      lookbookCount={0}
      onOpenLookbook={notYet}
      onOpenShortcuts={notYet}
      onStartOver={notYet}
    >
      <StepShell
        step={1}
        of={3}
        question="What do you need today?"
        sub="Three ways in. You can change your answers at any point."
        nextLabel="Continue"
        canContinue={false}
        onContinue={notYet}
      />
    </AppShell>
  );
}
