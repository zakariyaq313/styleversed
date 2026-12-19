import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { focusFirst, States } from '../storyKit.tsx';
import { LinkButton } from './LinkButton.tsx';

const meta = {
  title: 'Parts/LinkButton',
  component: LinkButton,
  decorators: [
    (Story) => (
      <States>
        <Story />
      </States>
    ),
  ],
  args: { children: 'Change', onClick: fn() },
} satisfies Meta<typeof LinkButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Underlined; thicker on hover and press. When it can't be used it isn't shown. */
export const Default: Story = {};

export const Focused: Story = { play: focusFirst('button') };
