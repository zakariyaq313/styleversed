import type { Meta, StoryObj } from '@storybook/react-vite';
import { resolve } from '../../engine/resolve.ts';
import type { Shown } from '../../engine/service.ts';
import { backLabel, eyebrow, pendingLine, tagLine } from '../../state/results.ts';
import {
  askFor,
  findAnswers,
  resultsFor,
  WHITE_OXFORD,
  wholeAnswers,
} from '../ResultsScreen/storyEngine.ts';
import { ResultStage, type ResultStageProps } from './ResultStage.tsx';

const find = resultsFor(askFor(WHITE_OXFORD));
const suits = resultsFor(askFor(wholeAnswers('interview')));

/** The stage's props for an outfit the engine ranked. */
function stageOf(
  shown: Shown | undefined,
  size: number,
): Omit<ResultStageProps, 'headingId' | 'phone'> {
  if (!shown) throw new Error('The engine returned nothing.');
  return {
    outfit: resolve(shown.ids),
    own: {},
    eyebrow: eyebrow(shown.rank, size),
    title: shown.strategy.name,
    reason: shown.reason,
    classic: shown.tags.classic,
    ...(shown.note ? { note: shown.note } : {}),
    tags: tagLine(shown.tags),
  };
}

const meta = {
  title: 'Results/ResultStage',
  component: ResultStage,
  decorators: [
    (Story) => (
      <main style={{ maxWidth: 980, padding: 24 }}>
        <Story />
      </main>
    ),
  ],
  args: { ...stageOf(find.picks[0], find.size), headingId: 'stage-h', phone: false },
} satisfies Meta<typeof ResultStage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The best match for an Optic White casual shirt at Dinner out. */
export const BestMatch: Story = {};

/** Further down the list, picked from the alternatives. */
export const Ranked: Story = { args: stageOf(find.picks[3], find.size) };

/** A suit on stage: whole outfits for a job interview. */
export const Suit: Story = { args: stageOf(suits.picks[0], suits.size) };

/** Your own colour is far from every named colour: one muted line says the pairings are rough. */
export const RoughPairing: Story = {
  args: {
    ...stageOf(
      resultsFor(
        askFor(
          findAnswers({
            top: {
              garmentId: 'ocbd',
              color: { kind: 'custom', oklch: [0.86, 0.29, 142], pairedAs: 'sage' },
            },
          }),
        ),
      ).picks[0],
      find.size,
    ),
    own: { top: [0.86, 0.29, 142] },
    roughNote:
      'Your casual shirt’s colour isn’t close to any colour our rules know, so these pairings are approximate.',
  },
};

/** After a swap: the rank line names the outfit it came from, with one step back to it. */
export const AfterSwap: Story = {
  args: {
    eyebrow: eyebrow(0, find.size, true),
    back: { label: backLabel(0), onClick: () => undefined },
  },
};

/** A change taking longer than 150 ms to rank: the photo dims, the words go quiet, nothing moves. */
export const Pending: Story = { args: { pending: pendingLine('wedding') } };

/** Phones: the figure panel spans the width and the text follows it. */
export const Phone: Story = {
  args: { phone: true },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
