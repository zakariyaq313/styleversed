import type { Meta, StoryObj } from '@storybook/react-vite';
import { Steps } from './Steps.tsx';

const meta = {
  title: 'Parts/Steps',
  component: Steps,
  decorators: [
    (Story) => (
      <div style={{ padding: 32 }}>
        <Story />
      </div>
    ),
  ],
  args: { steps: ['Your pieces', 'Where'], current: 0 },
} satisfies Meta<typeof Steps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The first question: the current step filled, the next outlined. */
export const First: Story = {};

/** The second: the first is ticked. */
export const Second: Story = { args: { current: 1 } };
