import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Choices } from '../Choices/Choices.tsx';
import { PieceList, PieceListItem } from '../PieceRow/PieceRow.tsx';
import { focusFirst, States } from '../storyKit.tsx';
import { Question, type QuestionProps } from './Question.tsx';

const WEATHER = [
  { value: 'Hot', label: 'Hot' },
  { value: 'Mild', label: 'Mild' },
  { value: 'Cold', label: 'Cold' },
  { value: 'Rainy', label: 'Rainy' },
];

/** One question in its card, answered by its chips. */
function Example(props: QuestionProps) {
  const [answer, setAnswer] = useState(props.answer);
  const [open, setOpen] = useState(props.open);
  return (
    <PieceList label="How you like it">
      <PieceListItem>
        <Question
          {...props}
          answer={answer}
          open={open}
          onToggle={() => {
            setOpen(!open);
          }}
          onClear={() => {
            setAnswer(null);
          }}
        >
          <Choices
            label="Weather"
            options={WEATHER}
            chosen={answer ? [answer] : []}
            onChoose={(value) => {
              setAnswer(value === answer ? null : value);
              if (value !== answer) setOpen(false);
            }}
          />
        </Question>
      </PieceListItem>
    </PieceList>
  );
}

const meta = {
  title: 'Parts/Question',
  component: Question,
  render: (args) => <Example {...args} />,
  decorators: [
    (Story) => (
      <States>
        <div style={{ width: 560 }}>
          <Story />
        </div>
      </States>
    ),
  ],
  args: {
    name: 'Weather',
    hint: 'Hot, mild, cold or rainy',
    icon: 'sun',
    answer: null,
    open: false,
    clearLabel: 'the weather',
    onToggle: fn(),
    onClear: fn(),
    children: null,
  },
} satisfies Meta<typeof Question>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Closed, with nothing chosen: what it's about, and a hint of what it holds. */
export const Closed: Story = {};

/** Open: its answers unfold below. */
export const Open: Story = { args: { open: true } };

/** Answered: the answer on the row, the disc filled, and Clear. */
export const Answered: Story = { args: { answer: 'Cold' } };

/** Several answers: Done closes it. */
export const Several: Story = {
  args: {
    name: 'Colours to avoid',
    hint: 'Browns, greens, reds and more',
    icon: 'not-these',
    answer: 'Greens',
    open: true,
    several: true,
    clearLabel: 'the colours to avoid',
  },
};

export const Focused: Story = { play: focusFirst('button') };
