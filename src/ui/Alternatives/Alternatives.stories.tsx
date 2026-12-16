import type { Meta, StoryObj } from '@storybook/react-vite';
import { resolve } from '../../engine/resolve.ts';
import { altCards, countText } from '../../state/results.ts';
import { askFor, resultsFor, WHITE_OXFORD } from '../ResultsScreen/storyEngine.ts';
import { Alternatives } from './Alternatives.tsx';

const find = resultsFor(askFor(WHITE_OXFORD));
/** The cards with the outfit of the given rank on stage; names say what differs from it. */
const cardsOn = (rank: number) => {
  const stage = find.picks.find((p) => p.rank === rank) ?? find.picks[0];
  if (!stage) throw new Error('The engine returned nothing.');
  return altCards(find.picks, WHITE_OXFORD, stage.ids, rank).map((card) => ({
    ...card,
    outfit: resolve(card.ids),
  }));
};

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

/** The first screen's six outfits, the best match on stage, filled and badged. */
export const BestOnStage: Story = {};

/** Another card picked: the badge moves to it, and the names compare with it. */
export const AnotherOnStage: Story = { args: { cards: cardsOn(find.picks[2]?.rank ?? 0) } };

/** Phones: a sideways rail that snaps card by card, without the outfit on stage. */
export const Phone: Story = {
  args: { phone: true },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
