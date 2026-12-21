import type { Meta, StoryObj } from '@storybook/react-vite';
import { States } from '../storyKit.tsx';
import { TierBadge } from './TierBadge.tsx';

const meta = {
  title: 'Parts/TierBadge',
  component: TierBadge,
  decorators: [
    (Story) => (
      <States>
        <Story />
      </States>
    ),
  ],
  args: { tier: 'consensus' },
} satisfies Meta<typeof TierBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Most guides agree. */
export const Consensus: Story = {};

/** Some guides, not all. */
export const OneSchool: Story = { args: { tier: 'one-school' } };

/** Our own reading of the guides. */
export const Heuristic: Story = { args: { tier: 'heuristic' } };
