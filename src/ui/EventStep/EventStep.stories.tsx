import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { EventStep } from './EventStep.tsx';

/** Step 2's answers, live. */
function Live({ initial }: { initial: string | null }) {
  const [event, setEvent] = useState(initial);
  return (
    <div style={{ padding: 32, maxWidth: 1104 }}>
      <h1 id="event-q" style={{ font: 'var(--type-question)', marginBottom: 28 }}>
        Where are you going?
      </h1>
      <EventStep labelledBy="event-q" event={event} onSelect={setEvent} />
    </div>
  );
}

const meta = {
  title: 'Steps/EventStep',
  component: Live,
  args: { initial: null },
} satisfies Meta<typeof Live>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Twelve events in three groups, then "No particular event"; each shows the level it sets. */
export const Unanswered: Story = {};

/** Dinner out chosen. */
export const Chosen: Story = { args: { initial: 'dinner' } };

/** Phones: two columns. */
export const Phone: Story = {
  args: { initial: 'none' },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
