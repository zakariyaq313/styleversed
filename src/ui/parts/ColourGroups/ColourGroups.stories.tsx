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

/** One group whose name the chips above it show, in the picker for a piece you own (D73). */
export const Hidden: Story = {
  args: { names: 'hidden', groups: [{ name: 'Usual', ids: ['black', 'espresso', 'chocolate'] }] },
};
