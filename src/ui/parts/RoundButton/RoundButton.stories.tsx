import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { focusFirst, State, States } from '../storyKit.tsx';
import { RoundButton } from './RoundButton.tsx';

/** The stage's arrows sit on the stage colour, so the stories do too. */
const meta = {
  title: 'Parts/RoundButton',
  component: RoundButton,
  decorators: [
    (Story) => (
      <div data-on-stage style={{ background: 'var(--stage)', minHeight: 160 }}>
        <States>
          <Story />
        </States>
      </div>
    ),
  ],
  args: { label: 'Next outfit', direction: 'next', onClick: fn() },
} satisfies Meta<typeof RoundButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Plain: a raised circle. */
export const Plain: Story = {};

/** Accent: the outfit's stage accent, for the next-outfit arrow. */
export const Accent: Story = { args: { tone: 'accent' } };

/** Quiet: Back, beside a screen's title. */
export const Quiet: Story = {
  args: { label: 'Back', direction: 'previous', tone: 'quiet' },
};

/** At the first outfit Previous stays in place, dimmed. */
export const Unavailable: Story = {
  args: { label: 'Previous outfit', direction: 'previous', unavailable: true },
};

export const Focused: Story = { args: { tone: 'accent' }, play: focusFirst('button') };

export const Pair: Story = {
  render: (args) => (
    <State name="Previous and next">
      <span style={{ display: 'flex', gap: 12 }}>
        <RoundButton label="Previous outfit" direction="previous" onClick={args.onClick} />
        <RoundButton label="Next outfit" direction="next" tone="accent" onClick={args.onClick} />
      </span>
    </State>
  ),
};
