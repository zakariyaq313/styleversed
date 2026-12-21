import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import type { TimeOfDay } from '../../state/flow.ts';
import { Where, type WhereProps } from './Where.tsx';

/** The question with its answers kept, as the app keeps them. */
function Answering({ event: first, time: firstTime, ...props }: WhereProps) {
  const [event, setEvent] = useState(first);
  const [time, setTime] = useState<TimeOfDay>(firstTime);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <Where {...props} event={event} time={time} onEvent={setEvent} onTime={setTime} />
    </div>
  );
}

const meta = {
  title: 'Screens/Where',
  component: Where,
  render: (args) => <Answering {...args} />,
  args: {
    steps: ['Where', 'How'],
    event: null,
    time: 'any',
    onEvent: fn(),
    onTime: fn(),
    onNext: fn(),
    onAnywhere: fn(),
  },
} satisfies Meta<typeof Where>;

export default meta;
type Story = StoryObj<typeof meta>;

/** On arrival: nothing chosen, and no Next yet. */
export const Arrival: Story = {};

/** Most events: what people wear there, then Next. */
export const Chosen: Story = { args: { event: 'friends' } };

/** A wedding also asks for the time of day, because its colours follow it. */
export const Wedding: Story = { args: { event: 'wedding' } };

/** Phones: the events' names, and the chosen one's meaning in a bar at the bottom (D81). */
export const Phone: Story = {
  args: { event: 'wedding' },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};

/** In Complete my outfit, after the visitor's own pieces. */
export const AfterPieces: Story = {
  args: { event: 'friends', steps: ['Your pieces', 'Where', 'How'], onBack: fn() },
};
