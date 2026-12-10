import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { userEvent, within } from 'storybook/test';
import { GARMENTS } from '../../data/garments.ts';
import { GarmentCombobox } from './GarmentCombobox.tsx';

/** One row's garment list, live. */
function Live({ slot, initial, phone }: { slot: string; initial: string | null; phone: boolean }) {
  const [value, setValue] = useState(initial);
  return (
    <div style={{ padding: 32, maxWidth: 460, minHeight: 640 }}>
      <GarmentCombobox
        label={slot === 'footwear' ? 'Shoes' : 'Top'}
        garments={GARMENTS.filter((g) => g.slot === slot)}
        value={value}
        noneLabel="Not decided, suggest one"
        phone={phone}
        onChange={(id) => {
          setValue(id);
        }}
      />
    </div>
  );
}

const meta = {
  title: 'Steps/GarmentCombobox',
  component: Live,
  args: { slot: 'top', initial: null, phone: false },
} satisfies Meta<typeof Live>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Closed, nothing chosen: the none option reads in the muted colour. */
export const Empty: Story = {};

/** Closed with a garment: the plain name, then the precise term in quieter type. */
export const Chosen: Story = { args: { initial: 'ocbd' } };

/**
 * Open from the keyboard on the shoes, where the names are easiest to confuse: the highlighted
 * option's "How to tell" sits in the footer, so the list never moves under the pointer.
 */
export const OpenWithTell: Story = {
  args: { slot: 'footwear', initial: 'derby' },
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('combobox');
    box.focus();
    await userEvent.keyboard('{ArrowDown}{ArrowUp}');
  },
};

/** Phones: a bottom sheet. A tap selects and keeps it open, with the tell under that option. */
export const PhoneSheet: Story = {
  args: { slot: 'footwear', initial: 'oxford', phone: true },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('combobox'));
  },
};
