import type { Meta, StoryObj } from '@storybook/react-vite';
import { resolve } from '../../engine/resolve.ts';
import { countText, forText, shownText, suggestedText } from '../../state/results.ts';
import { askFor, resultsFor, WHITE_OXFORD } from '../ResultsScreen/storyEngine.ts';
import { SeeAll, type SeeAllRow } from './SeeAll.tsx';

const find = resultsFor(askFor(WHITE_OXFORD));
const TAG = { high: 'HIGH CONTRAST', balanced: 'BALANCED', soft: 'SOFT CONTRAST' } as const;
const rows: SeeAllRow[] = find.rows.map((r) => {
  const outfit = resolve(r.ids);
  return {
    rank: r.rank,
    key: r.key,
    outfit,
    name: r.strategy.name,
    parts: suggestedText(outfit, WHITE_OXFORD),
    tag: TAG[r.tags.contrast],
    onStage: r.rank === 0,
  };
});

const meta = {
  title: 'Results/SeeAll',
  component: SeeAll,
  args: {
    open: true,
    onClose: () => undefined,
    title: `All ${countText(find.size)} outfits`,
    forText: forText(WHITE_OXFORD),
    band: null,
    onBand: () => undefined,
    rows,
    own: {},
    shown: shownText(rows.length, find.size, null),
    more: true,
    onMore: () => undefined,
    onPick: () => undefined,
    phone: false,
  },
} satisfies Meta<typeof SeeAll>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The first page, best first, the outfit on stage ringed. */
export const FirstPage: Story = {};

/** Filtered to soft contrast. */
export const Soft: Story = {
  args: {
    band: 'soft',
    rows: rows.filter((r) => r.tag === 'SOFT CONTRAST'),
    shown: shownText(rows.filter((r) => r.tag === 'SOFT CONTRAST').length, find.size, 'soft'),
  },
};

/** The end of the list: no more to show. */
export const LastPage: Story = { args: { rows: rows.slice(0, 5), more: false } };

/** The next page couldn't be loaded: the footer says so and offers to try again. */
export const PageFailed: Story = { args: { failed: true } };

/** Phones: full screen, the filter chips scroll sideways. */
export const Phone: Story = {
  args: { phone: true },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
