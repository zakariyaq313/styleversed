import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { focusFirst, State, States } from '../storyKit.tsx';
import { Button } from './Button.tsx';

const meta = {
  title: 'Parts/Button',
  component: Button,
  decorators: [
    (Story) => (
      <States>
        <Story />
      </States>
    ),
  ],
  args: { children: 'Next', iconEnd: 'arrow-right', onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The main button: ink, one per screen. */
export const Main: Story = {};

/** Quiet: the translucent chip fill, for Save and Share. */
export const Quiet: Story = {
  args: { variant: 'quiet', children: 'Save', icon: 'heart', iconEnd: undefined },
};

/** Soft: quiet, on a card, where the chip fill wouldn't show. */
export const Soft: Story = {
  args: { variant: 'soft', children: 'Download the card', icon: 'download', iconEnd: undefined },
};

/** Unavailable: dimmed, still focusable and announced as unavailable. */
export const Unavailable: Story = { args: { unavailable: true } };

/** Keyboard focus: the two-tone ring. */
export const Focused: Story = { play: focusFirst('button') };

/** Both kinds side by side, under any outfit's theme. */
export const Together: Story = {
  render: (args) => (
    <>
      <State name="Main">
        <Button {...args} />
      </State>
      <State name="Quiet">
        <Button variant="quiet" icon="heart" onClick={args.onClick}>
          Save
        </Button>
      </State>
      <State name="Quiet, Share">
        <Button variant="quiet" icon="share" onClick={args.onClick}>
          Share
        </Button>
      </State>
    </>
  ),
};
