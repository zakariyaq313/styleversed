import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { NO_PREFERENCE } from '../../state/how.ts';
import { How, type HowProps } from './How.tsx';

/** The questions with their answers kept, as the app keeps them. */
function Answering({ how: first, ...props }: HowProps) {
  const [how, setHow] = useState(first);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <How
        {...props}
        how={how}
        onChange={(change) => {
          setHow((now) => ({ ...now, ...change }));
        }}
      />
    </div>
  );
}

const meta = {
  title: 'Screens/How',
  component: How,
  render: (args) => <Answering {...args} />,
  args: {
    steps: ['Where', 'How'],
    event: 'friends',
    time: 'any',
    how: NO_PREFERENCE,
    onChange: fn(),
    onBack: fn(),
    onSuggest: fn(),
  },
} satisfies Meta<typeof How>;

export default meta;
type Story = StoryObj<typeof meta>;

/** On arrival: every row on the answer that changes nothing. */
export const Arrival: Story = {};

/** The approved board: a rugged look, without reds or pinks. */
export const Answered: Story = {
  args: { how: { ...NO_PREFERENCE, look: 'rugged', avoid: ['pink-red'] } },
};

/** Every question answered, so nothing is left to the app. */
export const Everything: Story = {
  args: {
    event: 'wedding',
    time: 'evening',
    how: {
      jacket: 'jacket',
      weather: 'cold',
      look: 'classic',
      colour: 'pop',
      avoid: ['beige-brown', 'green', 'pink-red', 'yellow-orange', 'purple'],
    },
  },
};

/** Phones: one column. A phone design comes after the desktop build. */
export const Phone: Story = {
  args: { how: { ...NO_PREFERENCE, look: 'rugged', avoid: ['pink-red'] } },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};

/** In Complete my outfit with a jacket of the visitor's own: there is nothing to ask about one. */
export const OwnJacket: Story = {
  args: { steps: ['Your pieces', 'Where', 'How'], ownJacket: true },
};
