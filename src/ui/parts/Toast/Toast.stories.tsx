import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { focusFirst } from '../storyKit.tsx';
import { Toast } from './Toast.tsx';

const meta = {
  title: 'Parts/Toast',
  component: Toast,
  decorators: [
    (Story) => (
      <div style={{ padding: 32, minHeight: 160 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    children: (
      <>
        Removed <b>High Contrast</b> for the office
      </>
    ),
    onUndo: fn(),
    onDismiss: fn(),
  },
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

/** After deleting a saved outfit: Undo puts it back. */
export const WithUndo: Story = {};

/** A note with nothing to undo. */
export const NoteOnly: Story = {
  render: (args) => <Toast onDismiss={args.onDismiss}>Link copied</Toast>,
};

export const Focused: Story = { play: focusFirst('button') };

/** Phones: it wraps inside the width. */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
