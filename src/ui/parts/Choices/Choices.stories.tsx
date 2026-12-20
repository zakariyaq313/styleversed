import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { focusFirst, States } from '../storyKit.tsx';
import { Choices } from './Choices.tsx';

const WEATHER = [
  { value: 'any', label: 'Any' },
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
      label={several ? 'Avoid' : 'Weather'}
      several={several}
      options={several ? COLOURS : WEATHER}
      chosen={chosen}
      onChoose={(value) => {
        if (!several) setChosen([value]);
        else if (chosen.includes(value)) setChosen(chosen.filter((v) => v !== value));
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
  args: { several: false, start: ['any'] },
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One answer: radios, starting on the one that changes nothing. */
export const One: Story = {};

/** Several answers: checkboxes. The tick takes the dots' place, so no chip changes width. */
export const Several: Story = { args: { several: true, start: ['greens'] } };

export const Focused: Story = { play: focusFirst('input') };
