import type { Meta, StoryObj } from '@storybook/react-vite';
import { within } from 'storybook/test';
import type { EngineClient } from '../../engine/client.ts';
import { findAnswers, inlineEngine, WHITE_OXFORD, wholeAnswers } from './storyEngine.ts';
import { ResultsScreen } from './ResultsScreen.tsx';

/** An engine that finds nothing, with the one choice to loosen. */
const emptyEngine: EngineClient = {
  ...inlineEngine(),
  results: () =>
    Promise.resolve({
      id: 1,
      kind: 'results',
      listId: 1,
      size: 0,
      picks: [],
      stuck: null,
      empty: {
        gate: null,
        release: { slot: 'footwear', what: 'colour', restores: 1284 },
        pref: null,
      },
      ms: 0,
    }),
};

const meta = {
  title: 'Results/ResultsScreen',
  component: ResultsScreen,
  args: {
    client: inlineEngine(),
    answers: WHITE_OXFORD,
    phone: false,
    onEvent: () => undefined,
    onStyle: () => undefined,
    onGarment: () => undefined,
    onColor: () => undefined,
    onEditAnswers: () => undefined,
    onStartOver: () => undefined,
    onAnnounce: () => undefined,
  },
  // The engine answers a moment after the first render; the story is ready once it has.
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByRole('heading', { level: 1 }, { timeout: 5000 });
  },
} satisfies Meta<typeof ResultsScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Find: an Optic White casual shirt at Dinner out, ranked by the real engine. */
export const Find: Story = {};

/** Find around your own colour. */
export const OwnColour: Story = {
  args: {
    answers: findAnswers({
      top: {
        garmentId: 'ocbd',
        color: { kind: 'custom', oklch: [0.42, 0.13, 20], pairedAs: 'burgundy' },
      },
    }),
  },
};

/** Whole outfits for a client meeting. */
export const Whole: Story = { args: { answers: wholeAnswers('client') } };

/** Nothing fits beyond step 3's checks: the one choice to loosen. Awaiting its design. */
export const NothingFits: Story = { args: { client: emptyEngine } };

/** Phones: stage, then the alternatives rail, then the editor. */
export const Phone: Story = {
  args: { phone: true },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
