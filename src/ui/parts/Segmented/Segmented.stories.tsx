import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { focusFirst, States } from '../storyKit.tsx';
import { Segmented } from './Segmented.tsx';

type Time = 'day' | 'evening' | 'any';

/** On a raised card, as beside the events. */
function Example({ start }: { start: Time }) {
  const [value, setValue] = useState<Time>(start);
  return (
    <div style={{ padding: 24, borderRadius: 24, background: 'var(--surface-raised)' }}>
      <Segmented
        label="Day or evening?"
        options={[
          { value: 'day', label: 'Day' },
          { value: 'evening', label: 'Evening' },
          { value: 'any', label: 'Not sure' },
        ]}
        value={value}
        onChange={setValue}
      />
    </div>
  );
}

const meta = {
  title: 'Parts/Segmented',
  component: Example,
  decorators: [
    (Story) => (
      <States>
        <Story />
      </States>
    ),
  ],
  args: { start: 'any' },
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The last answer is the default, and it changes nothing. */
export const Default: Story = {};

export const Chosen: Story = { args: { start: 'evening' } };

export const Focused: Story = { play: focusFirst('input:checked') };
