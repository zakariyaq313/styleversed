import type { Meta, StoryObj } from '@storybook/react-vite';
import { Skeleton } from './Skeleton.tsx';

const meta = {
  title: 'Results/Skeleton',
  component: Skeleton,
  args: { height: 480 },
  decorators: [
    (Story) => (
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          width: 320,
          height: 540,
          borderRadius: 28,
          background: 'var(--stage)',
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** While the first outfit is ranked and its photos load. */
export const Loading: Story = {};

/** The photos never came: the same outline, with the light off. */
export const Still: Story = { args: { still: true } };
