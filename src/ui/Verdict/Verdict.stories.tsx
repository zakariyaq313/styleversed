import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn, userEvent, within } from 'storybook/test';
import type { EngineClient } from '../../engine/client.ts';
import { contextOf, START, type Flow } from '../../state/flow.ts';
import { wornIds, type Mine } from '../../state/pieces.ts';
import { inlineEngine } from '../storyEngine.ts';
import type { ColorMode } from '../useColorMode.ts';
import { Verdict } from './Verdict.tsx';

interface SceneProps {
  pieces: Mine;
  event: NonNullable<Flow['event']>;
  client?: EngineClient;
  mode?: ColorMode;
  onPiece: () => void;
  onChange: () => void;
  onRetry: () => void;
}

const engine: EngineClient = inlineEngine();
const broken: EngineClient = {
  ...engine,
  check: () => Promise.reject(new Error('No engine')),
};

/** The screen with the outfit kept, as the app keeps it, judged by the real engine. */
function Scene({ pieces, event, client = engine, mode = 'light', ...actions }: SceneProps) {
  const [mine, setMine] = useState(pieces);
  const [where, setWhere] = useState(event);
  const flow: Flow = { ...START, screen: 'result', tool: 'check', event: where, pieces: mine };
  const outfit = wornIds(mine);
  const ctx = contextOf(flow);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      {outfit && ctx ? (
        <Verdict
          {...actions}
          client={client}
          flow={flow}
          outfit={outfit}
          ctx={ctx}
          mode={mode}
          onWear={setMine}
          onEvent={setWhere}
        />
      ) : null}
    </div>
  );
}

const BOARD: Mine = {
  layer: ['sport-coat', 'navy'],
  top: ['ocbd', 'light-blue'],
  bottom: ['chinos', 'olive'],
  footwear: ['derby', 'black'],
};
const ready = (canvasElement: HTMLElement) =>
  within(canvasElement).findByText(
    /to look at|This works|^Not for|^These don’t/,
    { selector: 'h1' },
    { timeout: 5000 },
  );

const meta = {
  title: 'Screens/Verdict',
  component: Scene,
  args: { pieces: BOARD, event: 'office', onPiece: fn(), onChange: fn(), onRetry: fn() },
  // The outfit's theme in the mode Storybook shows, as the app does it.
  render: (args, { globals }) => (
    <Scene {...args} mode={globals['mode'] === 'dark' ? 'dark' : 'light'} />
  ),
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
  },
} satisfies Meta<typeof Scene>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One thing to look at, and the change that settles it (canvas KV7). */
export const OneThing: Story = {};

/** The handle halfway: the change on the left, yours on the right (canvas KV7b). */
export const Comparing: Story = {
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
    within(canvasElement).getByRole('slider').focus();
    await userEvent.keyboard('{PageUp}{PageUp}{ArrowRight}{ArrowRight}');
  },
};

/** The change is on, with a way back. */
export const Fixed: Story = {
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Put on tobacco' }));
    await within(canvasElement).findByText('This works.');
  },
};

/** One piece the event rules out; the shoes' colour can wait. */
export const OnePiece: Story = {
  args: {
    pieces: {
      top: ['crew-tee', 'optic-white'],
      bottom: ['chinos', 'khaki'],
      footwear: ['derby', 'black'],
    },
  },
};

/** Wrong for the event, which comes before any detail (D76). */
export const Far: Story = {
  args: {
    event: 'interview',
    pieces: {
      ...BOARD,
      top: ['crew-tee', 'optic-white'],
      bottom: ['sweatpants', 'mid-grey'],
      footwear: ['running-sneaker', 'optic-white'],
    },
  },
};

/** The event is fine, but two pieces can't be worn together. */
export const Clash: Story = {
  args: {
    event: 'friends',
    pieces: { ...BOARD, bottom: ['jeans', 'mid-wash'], footwear: ['oxford', 'black'] },
  },
};

export const Failed: Story = {
  args: { client: broken },
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByRole('alert');
  },
};

/** Phones: the verdict, then the figure, then the piece to change before the others (D81). */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
