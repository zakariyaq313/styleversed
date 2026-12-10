import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ConflictAlert } from './ConflictAlert.tsx';

const meta = {
  title: 'Steps/ConflictAlert',
  component: ConflictAlert,
  decorators: [
    (Story) => (
      <div style={{ padding: 32, maxWidth: 1040 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    onChangeEvent: fn(),
    conflicts: [
      {
        kind: 'apart',
        slots: ['bottom', 'footwear'],
        text: 'Joggers (Lounge only) and a closed formal lace-up (Business casual and up) can’t be in the same outfit.',
      },
    ],
  },
} satisfies Meta<typeof ConflictAlert>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two pieces too far apart in formality. */
export const PiecesApart: Story = {};

/** Pieces apart, and pieces outside the event's level: one sentence each. */
export const PiecesAndEvent: Story = {
  args: {
    conflicts: [
      {
        kind: 'apart',
        slots: ['bottom', 'footwear'],
        text: 'Joggers (Lounge only) and a closed formal lace-up (Business casual and up) can’t be in the same outfit.',
      },
      {
        kind: 'event',
        slots: ['bottom'],
        text: 'Joggers are Lounge only; Dinner out is Smart casual.',
      },
    ],
  },
};

/** Phones: the way out goes under the sentences. */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
