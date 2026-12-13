import type { Meta, StoryObj } from '@storybook/react-vite';
import { within } from 'storybook/test';
import type { ColorId } from '../../data/colors.ts';
import { INITIAL_ANSWERS, type Answers } from '../../state/answers.ts';
import { CheckScreen } from './CheckScreen.tsx';
import { inlineEngine } from './storyEngine.ts';

const lib = (garmentId: string, id: ColorId) => ({
  garmentId,
  color: { kind: 'library' as const, id },
});

const checkOf = (pieces: Answers['pieces'], event = 'dinner'): Answers => ({
  ...INITIAL_ANSWERS,
  step: 'results',
  path: 'check',
  event,
  pieces,
});

/** The design's example: two things to look at, one with a fix. */
const TEE = checkOf({
  top: lib('crew-tee', 'ecru'),
  bottom: lib('chinos', 'khaki'),
  footwear: lib('penny-loafer', 'black'),
});

const meta = {
  title: 'Results/CheckScreen',
  component: CheckScreen,
  args: {
    client: inlineEngine(),
    answers: TEE,
    phone: false,
    onEvent: () => undefined,
    onChange: () => undefined,
    onAddJacket: () => undefined,
    onEditAnswers: () => undefined,
    onStartOver: () => undefined,
    onAnswers: () => undefined,
    onAnnounce: () => undefined,
  },
  // The engine answers a moment after the first render; the story is ready once it has.
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByRole('heading', { level: 1 }, { timeout: 5000 });
  },
} satisfies Meta<typeof CheckScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two things to look at: each check with its source, and the fix that clears one. */
export const ThingsToLookAt: Story = {};

/** A suit with sneakers at a client meeting: a fix swaps the shoes. */
export const Suit: Story = {
  args: {
    answers: checkOf(
      {
        layer: lib('suit', 'navy'),
        top: lib('dress-shirt', 'optic-white'),
        footwear: lib('leather-sneaker', 'optic-white'),
      },
      'client',
    ),
  },
};

/** Nothing to look at: the colours line alone. */
export const ThisWorks: Story = {
  args: {
    answers: checkOf({
      top: lib('ocbd', 'optic-white'),
      bottom: lib('chinos', 'navy'),
      footwear: lib('penny-loafer', 'chocolate'),
    }),
  },
};

/** Phones: the stage first, the fixes in a rail, then the editor. */
export const Phone: Story = {
  args: { phone: true },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
