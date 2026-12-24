import type { Meta, StoryObj } from '@storybook/react-vite';
import { State, States } from '../storyKit.tsx';
import { Stamp } from './Stamp.tsx';

const meta = {
  title: 'Parts/Stamp',
  component: Stamp,
  decorators: [
    (Story) => (
      <div data-on-stage style={{ background: 'var(--stage)' }}>
        <States>
          <Story />
        </States>
      </div>
    ),
  ],
  args: { children: 'Classic.' },
} satisfies Meta<typeof Stamp>;

export default meta;
type Story = StoryObj<typeof meta>;

/** By the figure's shoulder on the stage, on the outfits that earn it. */
export const Large: Story = {};

/** The casual outfits that earn one (D85). */
export const Effortless: Story = { args: { children: 'Effortless.' } };

/** On cards. */
export const Small: Story = { args: { size: 'small' } };

/** On the verdict, when there is something to look at. */
export const Warn: Story = { args: { children: 'One thing.', tone: 'warn', size: 'small' } };

export const Both: Story = {
  render: () => (
    <>
      <State name="Stage">
        <Stamp>Classic.</Stamp>
      </State>
      <State name="Card">
        <Stamp size="small">Classic.</Stamp>
      </State>
    </>
  ),
};
