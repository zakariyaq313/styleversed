import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { StepShell } from './StepShell.tsx';

const meta = {
  title: 'Shell/StepShell',
  component: StepShell,
  args: {
    step: 1,
    of: 3,
    question: 'What do you need today?',
    sub: 'Three ways in. You can change your answers at any point.',
    nextLabel: 'Continue',
    canContinue: false,
    onContinue: fn(),
  },
} satisfies Meta<typeof StepShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Step 1, unanswered: no Back, and Continue is aria-disabled with a dashed outline. */
export const FirstStepNotReady: Story = {};

/** Answered: Continue fills. */
export const Ready: Story = {
  args: { canContinue: true },
};

const middleStep = {
  step: 2,
  question: 'Where are you going?',
  sub: 'This sets how formal the outfit should be.',
  onBack: fn(),
  canContinue: true,
  nextNote: 'Dinner out · Smart casual',
};

/** A middle step: Back appears, and the note says what was chosen. */
export const WithBack: Story = {
  args: middleStep,
};

/** The last step names what happens next. */
export const LastStep: Story = {
  args: {
    step: 3,
    question: 'What do you have?',
    onBack: fn(),
    canContinue: true,
    nextLabel: 'Show outfits',
    nextNote: 'We’ll suggest the shoes and a jacket',
  },
};

/** The whole-outfit path has two steps. */
export const TwoSteps: Story = {
  args: {
    step: 2,
    of: 2,
    question: 'Where are you going?',
    onBack: fn(),
    nextLabel: 'Show outfits',
  },
};

/** A phone: the footer sticks to the bottom, Back is round, Continue takes the row. */
export const Phone: Story = {
  args: middleStep,
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
