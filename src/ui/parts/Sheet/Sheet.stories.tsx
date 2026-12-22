import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../Button/Button.tsx';
import { Sheet } from './Sheet.tsx';

/** A phone screen: a stage above, the sheet below, as on the result. */
function Screen({ startRaised }: { startRaised: boolean }) {
  const [raised, setRaised] = useState(startRaised);
  return (
    <main style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <div style={{ flex: 1, background: 'var(--stage)' }} />
      <Sheet
        raised={raised}
        onRaise={setRaised}
        over={raised}
        handle={raised ? 'Hide the details' : 'Show the details'}
      >
        <h1 style={{ margin: 0, font: 'var(--type-d2)' }}>Balanced Neutrals</h1>
        {raised ? (
          <p style={{ font: 'var(--type-body)' }}>
            Easy contrast for the office: a light blue casual shirt a step lighter than the mid grey
            formal trousers, under an olive soft blazer.
          </p>
        ) : null}
        <Button variant="quiet" icon="share">
          Share
        </Button>
      </Sheet>
    </main>
  );
}

const meta = {
  title: 'Parts/Sheet',
  component: Screen,
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
  // A screen's height: on the docs page it gets a frame of its own, the size of a phone.
  parameters: { docs: { story: { inline: false, height: '640px' } } },
  args: { startRaised: false },
} satisfies Meta<typeof Screen>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Let down: the outfit's name, and a handle to pull it up or press. */
export const Down: Story = {};

/** Pulled up over the stage, which keeps its size. */
export const Raised: Story = { args: { startRaised: true } };
