import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Toast } from './Toast.tsx';

const meta = {
  title: 'Shell/Toast',
  component: Toast,
  decorators: [
    (Story) => (
      <div style={{ minHeight: 240 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    text: 'Suit removed, so the trousers are yours to choose.',
    onUndo: fn(),
    onDismiss: fn(),
  },
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Releasing a suit on step 3: Undo puts it back. */
export const WithUndo: Story = {};

/** Phones: full width, above the steps' sticky footer when there is one. */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
