import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { focusFirst } from '../storyKit.tsx';
import { Summary } from './Summary.tsx';

const meta = {
  title: 'Parts/Summary',
  component: Summary,
  decorators: [
    (Story) => (
      <div style={{ padding: 32 }}>
        <Story />
      </div>
    ),
  ],
  args: { text: 'Meeting friends', onChange: fn() },
} satisfies Meta<typeof Summary>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Where you're going, with Change. */
export const Default: Story = {};

/** With preferences: everything asked, in one line. */
export const WithPreferences: Story = {
  args: { text: 'For meeting friends · Rugged · no greens' },
};

export const Focused: Story = { play: focusFirst('button') };
