import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from '../Button/Button.tsx';
import { PieceFlag } from './PieceFlag.tsx';

const meta = {
  title: 'Parts/PieceFlag',
  component: PieceFlag,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 420, padding: 20 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    notes: ['Black leather reads business while khaki reads country; brown shoes sit easier.'],
  },
} satisfies Meta<typeof PieceFlag>;

export default meta;
type Story = StoryObj<typeof meta>;

/** What is wrong with a piece, and the ways to settle it. */
export const WithWays: Story = {
  args: {
    children: (
      <>
        <Button onClick={fn()}>Put on tobacco</Button>
        <Button variant="quiet" onClick={fn()}>
          Change them
        </Button>
      </>
    ),
  },
};

/** Only the note, when there is nothing to put on instead. */
export const NoteOnly: Story = {};

/** One short note and one way, side by side. */
export const Inline: Story = {
  args: {
    inline: true,
    notes: ['Too casual for the office'],
    children: <Button onClick={fn()}>Swap it for me</Button>,
  },
};
