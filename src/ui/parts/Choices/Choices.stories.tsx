import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { focusFirst, States } from '../storyKit.tsx';
import { Choices } from './Choices.tsx';

const WEATHER = [
  { value: 'hot', label: 'Hot' },
  { value: 'cold', label: 'Cold' },
];
const COLOURS = [
  { value: 'browns', label: 'Browns', dots: ['#d4cab0', '#b4835b', '#5c3e35'] },
  { value: 'greens', label: 'Greens', dots: ['#adbba1', '#646a45', '#335749'] },
  { value: 'purples', label: 'Purples', dots: ['#d2c4d6', '#462639'] },
];

function Example({ several, start }: { several: boolean; start: readonly string[] }) {
  const [chosen, setChosen] = useState(start);
  return (
    <Choices
      label={several ? 'Colours to avoid' : 'Weather'}
      options={several ? COLOURS : WEATHER}
      chosen={chosen}
      onChoose={(value) => {
        if (chosen.includes(value)) setChosen(chosen.filter((v) => v !== value));
        else if (!several) setChosen([value]);
        else setChosen([...chosen, value]);
      }}
    />
  );
}

const meta = {
  title: 'Parts/Choices',
  component: Example,
  decorators: [
    (Story) => (
      <States>
        <Story />
      </States>
    ),
  ],
  args: { several: false, start: [] },
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One answer, none chosen to begin with: pressing the chosen chip again lets it go. */
export const One: Story = {};

/** Several answers. The tick takes the dots' place, so no chip changes width. */
export const Several: Story = { args: { several: true, start: ['greens'] } };

export const Focused: Story = { play: focusFirst('button') };
