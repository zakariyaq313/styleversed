import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn, userEvent, within } from 'storybook/test';
import { withMine, type Mine } from '../../state/pieces.ts';
import { Pieces } from './Pieces.tsx';

interface SceneProps {
  tool?: 'complete' | 'check';
  pieces: Mine;
  mode: 'light' | 'dark';
  onBack: () => void;
  onNext: () => void;
}

/** The screen with the pieces kept, as the app keeps them. */
function Scene({ pieces, tool = 'complete', ...props }: SceneProps) {
  const [mine, setMine] = useState(pieces);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <Pieces
        {...props}
        tool={tool}
        pieces={mine}
        onCheck={() => undefined}
        steps={tool === 'check' ? ['Your outfit', 'Where'] : ['Your pieces', 'Where', 'How']}
        onPiece={(slot, piece) => {
          setMine((now) => withMine(now, slot, piece));
        }}
      />
    </div>
  );
}

const CHINOS: Mine = { bottom: ['chinos', 'olive'] };
const open = async (canvasElement: HTMLElement, name: RegExp) => {
  await userEvent.click(await within(canvasElement).findByRole('button', { name }));
};

const meta = {
  title: 'Screens/Pieces',
  component: Scene,
  args: { pieces: {}, mode: 'light', onBack: fn(), onNext: fn() },
  render: (args, { globals }) => (
    <Scene {...args} mode={globals['mode'] === 'dark' ? 'dark' : 'light'} />
  ),
} satisfies Meta<typeof Scene>;

export default meta;
type Story = StoryObj<typeof meta>;

/** On arrival: nothing added, the figure all in grey. */
export const Empty: Story = {};

/** Olive chinos added, the rest for the app to pick (canvas CP4). */
export const Chinos: Story = { args: { pieces: CHINOS } };

/** The chinos open: the garment, then every colour in one list (canvas MC1). */
export const Open: Story = {
  args: { pieces: CHINOS },
  play: ({ canvasElement }) => open(canvasElement, /^Bottom/),
};

/** A colour the garment isn't usually sold in, found by a shop's name for it. */
export const Search: Story = {
  args: { pieces: CHINOS },
  play: async ({ canvasElement }) => {
    await open(canvasElement, /^Bottom/);
    await userEvent.type(within(canvasElement).getByRole('searchbox'), 'green');
  },
};

/** A suit is one piece and brings its own trousers. */
export const Suit: Story = { args: { pieces: { layer: ['suit', 'navy'] } } };

/** Nothing left to pick. */
export const Whole: Story = {
  args: {
    pieces: {
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      footwear: ['oxford', 'black'],
    },
  },
};

/** Check my outfit asks for everything you have on (canvas KP). */
export const ToCheck: Story = {
  args: { tool: 'check', pieces: { ...CHINOS, top: ['ocbd', 'light-blue'] } },
};

/** Phones: a tag for each piece beside the figure (D81). */
export const Phone: Story = {
  args: { pieces: CHINOS },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};

/** A tag opened: its choices in a sheet, with the figure above. */
export const PhoneOpen: Story = {
  ...Phone,
  play: ({ canvasElement }) => open(canvasElement, /^Bottom/),
};
