import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Landing, type LandingProps } from './Landing.tsx';

/** The landing, which takes its theme from its outfit, and on phones remembers its day. */
function Page(props: Omit<LandingProps, 'day' | 'onDay'>) {
  const [day, setDay] = useState(0);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <Landing {...props} day={day} onDay={setDay} />
    </div>
  );
}

const meta = {
  title: 'Screens/Landing',
  component: Page,
  args: { mode: 'light', onSuggest: fn(), onExample: fn(), onComplete: fn(), onCheck: fn() },
  render: (args, { globals }) => (
    <Page {...args} mode={globals['mode'] === 'dark' ? 'dark' : 'light'} />
  ),
} satisfies Meta<typeof Page>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The promise, the three ways in, and what the engine really suggests for the office. */
export const Default: Story = {};

/** Before the two tools are built: only the main way in. */
export const SuggestOnly: Story = {
  render: ({ onSuggest, onExample }, { globals }) => (
    <Page
      onSuggest={onSuggest}
      onExample={onExample}
      mode={globals['mode'] === 'dark' ? 'dark' : 'light'}
    />
  ),
};

/** Phones: a cover to turn, a day and its outfit at a time, and the three ways in (D91). */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
