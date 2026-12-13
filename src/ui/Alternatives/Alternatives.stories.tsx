import type { Meta, StoryObj } from '@storybook/react-vite';
import { resolve } from '../../engine/resolve.ts';
import { altCards, countText } from '../../state/results.ts';
import { askFor, resultsFor, WHITE_OXFORD } from '../ResultsScreen/storyEngine.ts';
import { Alternatives } from './Alternatives.tsx';

const find = resultsFor(askFor(WHITE_OXFORD));
const cardsOn = (stage: number) =>
  altCards(find.picks, WHITE_OXFORD, stage).map((card) => ({
    ...card,
    outfit: resolve(card.ids),
  }));

const meta = {
  title: 'Results/Alternatives',
  component: Alternatives,
  decorators: [
    (Story) => (
      <main style={{ maxWidth: 980, padding: 24 }}>
        <Story />
      </main>
    ),
  ],
  args: {
    cards: cardsOn(0),
    own: {},
    title: 'Other ways to wear it',
    more: { label: `See all ${countText(find.size)}`, onClick: () => undefined },
    onPick: () => undefined,
    headingId: 'alt-h',
    phone: false,
  },
} satisfies Meta<typeof Alternatives>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The first screen's six outfits, the best match on stage and ringed. */
export const BestOnStage: Story = {};

/** Another card picked: the ring moves to it. */
export const AnotherOnStage: Story = { args: { cards: cardsOn(find.picks[2]?.rank ?? 0) } };

/** Phones: a sideways rail that snaps card by card. */
export const Phone: Story = {
  args: { phone: true },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
