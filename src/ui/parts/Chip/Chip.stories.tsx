import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { focusFirst, States } from '../storyKit.tsx';
import { Chip } from './Chip.tsx';

const meta = {
  title: 'Parts/Chip',
  component: Chip,
  decorators: [
    (Story) => (
      <States>
        <Story />
      </States>
    ),
  ],
  args: { children: 'Chinos', pressed: false, onToggle: fn() },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};

/** On: ink, with a tick, so the state never rests on colour. */
export const On: Story = { args: { pressed: true } };

export const Unavailable: Story = { args: { unavailable: true } };

export const Focused: Story = { play: focusFirst('button') };

const KINDS = ['Chinos', 'Wool trousers', 'Jeans', 'Shorts', 'Suit trousers'];

/** The garment chips wrap, as on the editor (Ed4c). */
export const Wrapping: Story = {
  render: function Render() {
    const [on, setOn] = useState('Chinos');
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, maxWidth: 360 }}>
        {KINDS.map((kind) => (
          <Chip
            key={kind}
            pressed={on === kind}
            onToggle={() => {
              setOn(kind);
            }}
          >
            {kind}
          </Chip>
        ))}
      </div>
    );
  },
};
