import type { Meta, StoryObj } from '@storybook/react-vite';
import { BLAZER, DARK, LIGHT, SATURATED } from '../ResultsScreen/storyEngine.ts';
import { OutfitView, type OutfitViewProps } from './OutfitView.tsx';

/** The figure on its panel, as the stage shows it. */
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
          background: 'var(--panel)',
        }}
      >
        <OutfitView {...figure} />
      </div>
    </div>
  );
}

const meta = {
  title: 'Results/OutfitView',
  component: OnPanel,
  args: { outfit: BLAZER, height: 400, panel: { width: 320, height: 460 } },
} satisfies Meta<typeof OnPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The design's first-load outfit: a soft blazer over a white Oxford, mid grey, tobacco. */
export const Blazer: Story = {};

/** Pale pieces: on a light panel the white tee and sneakers get an outline in their own hue. */
export const Light: Story = { args: { outfit: LIGHT } };

/** A suit: the jacket and trousers in one colour, the layer told apart by its shape. */
export const Suit: Story = { args: { outfit: DARK } };

/** Saturated colours: the figure is the most chromatic thing on screen. */
export const Saturated: Story = { args: { outfit: SATURATED } };

/** Your own colour (D32) shows exactly, in place of the library colour it is judged as. */
export const OwnColour: Story = {
  args: { outfit: LIGHT, own: { top: [0.42, 0.13, 20] } },
};

/** The mini figure in a card: decorative there, since the card names its pieces. */
export const Mini: Story = {
  args: { outfit: SATURATED, height: 64, decorative: true, panel: { width: 52, height: 76 } },
};
