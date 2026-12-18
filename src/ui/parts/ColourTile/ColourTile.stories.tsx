import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type KeyboardEvent } from 'react';
import { fn } from 'storybook/test';
import type { ColorId } from '../../../data/colors.ts';
import { focusFirst, States, swatch } from '../storyKit.tsx';
import { ColourTile } from './ColourTile.tsx';

const meta = {
  title: 'Parts/ColourTile',
  component: ColourTile,
  decorators: [
    (Story) => (
      <States>
        <div
          role="radiogroup"
          aria-label="Colour"
          style={{ background: 'var(--surface-raised)', borderRadius: 18, padding: 12 }}
        >
          <Story />
        </div>
      </States>
    ),
  ],
  args: { name: 'Olive', color: swatch('olive'), selected: false, onSelect: fn() },
} satisfies Meta<typeof ColourTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Chosen: a dark ring, a check badge and the name in bold. */
export const Chosen: Story = { args: { selected: true } };

/** Focus rings the whole tile. */
export const Focused: Story = { play: focusFirst('button') };

/** A pale colour keeps its edge from the thin inner line. */
export const Pale: Story = { args: { name: 'Optic White', color: swatch('optic-white') } };

const ROW: readonly ColorId[] = [
  'optic-white',
  'light-blue',
  'stone',
  'olive',
  'navy',
  'espresso',
  'burgundy',
];

/** A row of the picker: one tab stop, arrow keys move and choose (roving tabindex). */
export const Row: Story = {
  render: function Render() {
    const [chosen, setChosen] = useState(3);
    const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const next = (index + step + ROW.length) % ROW.length;
      setChosen(next);
      const tiles = event.currentTarget.parentElement?.querySelectorAll('button');
      tiles?.[next]?.focus();
    };
    return (
      <span style={{ display: 'flex', gap: 4 }}>
        {ROW.map((id, index) => (
          <ColourTile
            key={id}
            name={
              id === 'optic-white'
                ? 'Optic White'
                : id.replace('-', ' ').replace(/^./, (c) => c.toUpperCase())
            }
            color={swatch(id)}
            selected={chosen === index}
            tabIndex={chosen === index ? 0 : -1}
            onSelect={() => {
              setChosen(index);
            }}
            onKeyDown={(event) => {
              move(event, index);
            }}
          />
        ))}
      </span>
    );
  },
};
