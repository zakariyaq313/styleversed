import type { Meta, StoryObj } from '@storybook/react-vite';
import { BLAZER, DARK, LIGHT, SATURATED } from '../storyEngine.ts';
import { OutfitView, type OutfitViewProps } from './OutfitView.tsx';

/** The figure on a stage, before it takes a colour from the outfit. */
function OnPanel(props: OutfitViewProps & { panel: { width: number; height: number } }) {
  const { panel, ...figure } = props;
  return (
    <div style={{ padding: 24 }}>
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          width: panel.width,
          height: panel.height,
          borderRadius: panel.width > 100 ? 22 : 10,
          background: 'var(--stage)',
        }}
      >
        <OutfitView {...figure} />
      </div>
    </div>
  );
}

const meta = {
  title: 'Parts/OutfitView',
  component: OnPanel,
  args: { outfit: BLAZER, height: 400, panel: { width: 320, height: 460 } },
} satisfies Meta<typeof OnPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The design's first-load outfit: a soft blazer over a white Oxford, mid grey, tobacco. */
export const Blazer: Story = {};

/** Pale pieces. */
export const Light: Story = { args: { outfit: LIGHT } };

/** A suit: the jacket and trousers in one colour, the layer told apart by its shape. */
export const Suit: Story = { args: { outfit: DARK } };

/** Saturated colours: the figure is the most chromatic thing on screen. */
export const Saturated: Story = { args: { outfit: SATURATED } };

/** The mini figure in a card: decorative there, since the card names its pieces. */
export const Mini: Story = {
  args: { outfit: SATURATED, height: 64, decorative: true, panel: { width: 52, height: 76 } },
};
