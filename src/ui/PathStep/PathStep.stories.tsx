import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import type { Path } from '../../state/answers.ts';
import { PathStep } from './PathStep.tsx';

/** Step 1's answers, live: choosing a card checks it. */
function Live({ initial }: { initial: Path | null }) {
  const [path, setPath] = useState(initial);
  return (
    <div style={{ padding: 32, maxWidth: 1104 }}>
      <h1 id="path-q" style={{ font: 'var(--type-question)', marginBottom: 28 }}>
        What do you need today?
      </h1>
      <PathStep labelledBy="path-q" path={path} onSelect={setPath} />
    </div>
  );
}

const meta = {
  title: 'Steps/PathStep',
  component: Live,
  args: { initial: null },
} satisfies Meta<typeof Live>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Nothing chosen yet. */
export const Unanswered: Story = {};

/** "Check an outfit" chosen. */
export const Chosen: Story = { args: { initial: 'check' } };

/** Phones: one column; the icon sits beside the title and the example is dropped. */
export const Phone: Story = {
  args: { initial: 'find' },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
