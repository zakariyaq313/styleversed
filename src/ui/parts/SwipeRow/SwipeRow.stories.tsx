import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Chip } from '../Chip/Chip.tsx';
import { SwipeRow } from './SwipeRow.tsx';

const NAMES = ['T-shirt', 'Polo shirt', 'Casual shirt', 'Formal shirt', 'Sweater', 'Sweatshirt'];

function Row() {
  const [on, setOn] = useState('Formal shirt');
  return (
    <div style={{ padding: 20 }}>
      <SwipeRow label="Garment" chosen={on}>
        {NAMES.map((name) => (
          <Chip
            key={name}
            pressed={name === on}
            onToggle={() => {
              setOn(name);
            }}
          >
            {name}
          </Chip>
        ))}
      </SwipeRow>
    </div>
  );
}

const meta = { title: 'Parts/SwipeRow', component: Row } satisfies Meta<typeof Row>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Wide: the chips wrap. */
export const Wide: Story = {};

/** Phones: one row to swipe, with the chosen chip in view. */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
