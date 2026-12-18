import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { OutfitView } from '../../OutfitView/OutfitView.tsx';
import { BLAZER } from '../../ResultsScreen/storyEngine.ts';
import { focusFirst, swatch } from '../storyKit.tsx';
import { SavedCard } from './SavedCard.tsx';

const meta = {
  title: 'Parts/SavedCard',
  component: SavedCard,
  decorators: [
    (Story) => (
      <div style={{ padding: 32 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    figure: <OutfitView outfit={BLAZER} height={225} decorative ground="stage" />,
    name: 'Balanced Neutrals',
    colors: [swatch('navy'), swatch('optic-white'), swatch('mid-grey'), swatch('tobacco')],
    meta: 'Drinks with friends · 16 Dec',
    onOpen: fn(),
  },
} satisfies Meta<typeof SavedCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** In the Lookbook: the figure on its stage, the name, its colours and when it was saved. */
export const Default: Story = {};

export const Focused: Story = { play: focusFirst('button') };
