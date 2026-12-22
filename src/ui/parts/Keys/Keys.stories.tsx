import type { Meta, StoryObj } from '@storybook/react-vite';
import { Keys } from './Keys.tsx';

const meta = {
  title: 'Coming in v2/Keys',
  component: Keys,
  decorators: [
    (Story) => (
      <div style={{ padding: 32 }}>
        <Story />
      </div>
    ),
  ],
  args: { keys: ['Shift', 'S'], action: 'Copy the link' },
} satisfies Meta<typeof Keys>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A shortcut on the shortcut sheet. */
export const Combination: Story = {};

export const Single: Story = { args: { keys: ['?'], action: 'This sheet' } };
