import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ColourGroups, type ColourGroupsProps } from './ColourGroups.tsx';

function Scene({ value, ...props }: ColourGroupsProps) {
  const [colour, setColour] = useState(value);
  return (
    <div style={{ maxWidth: 580, padding: 20, background: 'var(--surface-raised)' }}>
      <ColourGroups {...props} value={colour} onChoose={setColour} />
    </div>
  );
}

const meta = {
  title: 'Parts/ColourGroups',
  component: Scene,
  args: {
    groups: [
      { name: 'Usual', ids: ['black', 'espresso', 'chocolate'] },
      { name: 'Less common', ids: ['oxblood', 'saddle'] },
    ],
    value: 'black',
    onChoose: () => undefined,
  },
} satisfies Meta<typeof Scene>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Each group's name beside it, as on the result (canvas R7). */
export const Beside: Story = {};

/** Above it, in the picker for a piece you own (canvas MC1). */
export const Above: Story = {
  args: {
    names: 'above',
    groups: [
      { name: 'Usual for lace-ups', ids: ['black', 'espresso'] },
      { name: 'Not usual for lace-ups', aside: 'yours might be', ids: ['teal', 'lavender'] },
    ],
  },
};
