import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn, userEvent, within } from 'storybook/test';
import type { EngineClient } from '../../engine/client.ts';
import { askOf, flowReducer, START, type Flow } from '../../state/flow.ts';
import { inlineEngine } from '../storyEngine.ts';
import type { ColorMode } from '../useColorMode.ts';
import { useRanking, type Ranking } from '../useRanking.ts';
import { Result, type ResultActions } from './Result.tsx';

interface SceneProps extends ResultActions {
  flow: Flow;
  /** Stands in for the engine's answer, for the states it rarely gives. */
  ranking?: Ranking;
  mode?: ColorMode;
}

const engine: EngineClient = inlineEngine();

/** The screen with the outfit kept, as the app keeps it, ranked by the real engine. */
function Scene({ flow, ranking, mode = 'light', ...actions }: SceneProps) {
  const [now, setNow] = useState(flow);
  const real = useRanking(engine, askOf(now), { onScreen: true });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <Result
        {...actions}
        client={engine}
        ranking={ranking ?? real}
        flow={now}
        mode={mode}
        onOutfit={(outfit) => {
          setNow((f) => ({ ...f, outfit }));
        }}
        onChange={() => undefined}
        onWear={(pieces) => {
          setNow((f) => flowReducer(f, { type: 'wear', pieces }));
        }}
        onPiece={() => undefined}
        onEvent={(event) => {
          setNow((f) => flowReducer(f, { type: 'event', event }));
        }}
      />
    </div>
  );
}

const friends: Flow = { ...START, screen: 'result', event: 'friends' };
const still: Ranking = { latest: null, busy: false, failed: false, retry: () => undefined };
const open = async (canvasElement: HTMLElement, ...names: RegExp[]) => {
  const canvas = within(canvasElement);
  for (const name of names) {
    await userEvent.click(await canvas.findByRole('button', { name }, { timeout: 5000 }));
  }
};

const meta = {
  title: 'Screens/Result',
  component: Scene,
  args: { flow: friends, onSave: fn(), onBuild: fn(), onJudged: fn() },
  // The outfit's theme in the mode Storybook shows, as the app does it.
  render: (args, { globals }) => (
    <Scene {...args} mode={globals['mode'] === 'dark' ? 'dark' : 'light'} />
  ),
  // The engine answers a moment after the first render; the story is ready once it has.
  play: ({ canvasElement }) => open(canvasElement, /^Why this works/, /^Why this works/),
} satisfies Meta<typeof Scene>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The best of six for meeting friends. */
export const Best: Story = {};

/** Every reason the engine gave (canvas R6). */
export const Why: Story = { play: ({ canvasElement }) => open(canvasElement, /^Why this works/) };

/** A piece's options, best first (canvas R5). */
export const Shoes: Story = { play: ({ canvasElement }) => open(canvasElement, /^Shoes/) };

/** Any garment, any colour (canvas R7). */
export const AnyShoes: Story = {
  play: ({ canvasElement }) => open(canvasElement, /^Shoes/, /^Any shoes/),
};

/** Without a jacket, and with more asked for. */
export const NoJacket: Story = {
  args: {
    flow: {
      ...friends,
      how: { jacket: 'none', weather: 'hot', look: 'relaxed', colour: 'any', avoid: ['green'] },
    },
  },
};

/** A suit is one piece. */
export const Suit: Story = {
  args: {
    flow: {
      ...friends,
      event: 'client',
      outfit: {
        layer: ['suit', 'navy'],
        top: ['dress-shirt', 'optic-white'],
        bottom: null,
        footwear: ['derby', 'chocolate'],
      },
    },
  },
};

/** Something the visitor put on that we wouldn't have suggested. */
export const ToLookAt: Story = {
  args: {
    flow: {
      ...friends,
      event: 'office',
      outfit: {
        layer: ['unstructured-blazer', 'navy'],
        top: ['ocbd', 'light-blue'],
        bottom: ['sweatpants', 'light-grey'],
        footwear: ['penny-loafer', 'espresso'],
      },
    },
  },
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByText(/to look at/, {}, { timeout: 5000 });
  },
};

const theirs = (pieces: Flow['pieces'], event: string): Flow => ({
  ...friends,
  tool: 'complete',
  pieces,
  event,
});
const nothing = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  await within(canvasElement).findByText(/^(Nothing fits|These don’t)/, {}, { timeout: 5000 });
};
const TSHIRT: Flow = theirs({ layer: ['sport-coat', 'navy'], top: ['crew-tee', 'navy'] }, 'office');

/** Nothing goes with a piece of theirs (canvas N7). */
export const NothingFits: Story = { args: { flow: TSHIRT }, play: nothing };

/** Several of their pieces are in the way. */
export const NoneOfThemFit: Story = {
  args: {
    flow: theirs(
      { bottom: ['jeans', 'mid-wash'], footwear: ['canvas-sneaker', 'optic-white'] },
      'client',
    ),
  },
  play: nothing,
};

/** Two of their pieces can't be worn together. */
export const Clash: Story = {
  args: {
    flow: theirs({ bottom: ['jeans', 'mid-wash'], footwear: ['oxford', 'black'] }, 'none'),
  },
  play: nothing,
};

/** We swapped the piece in the way (canvas N2b). */
export const Swapped: Story = {
  args: { flow: TSHIRT },
  play: async ({ canvasElement }) => {
    await open(canvasElement, /^Swap it for me/);
    await within(canvasElement).findByText(/^We swapped/, {}, { timeout: 5000 });
  },
};

/** The engine hasn't answered yet (canvas ST1). */
export const Waiting: Story = {
  args: { ranking: { ...still, busy: true } },
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByText(/^Ranking/);
  },
};

export const Failed: Story = {
  args: { ranking: { ...still, failed: true } },
  play: () => undefined,
};

/** Phones: the outfit fills the screen, and the rest is in a sheet to pull up (D81). */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: ({ canvasElement }) => open(canvasElement, /^Show the details/, /^Hide the details/),
};

/** The sheet pulled up over the figure, which stays as it is. */
export const PhoneDetails: Story = {
  ...Phone,
  play: ({ canvasElement }) => open(canvasElement, /^Show the details/),
};

/** A piece being changed: the figure makes room, so the whole outfit shows each choice. */
export const PhoneShoes: Story = {
  ...Phone,
  play: ({ canvasElement }) => open(canvasElement, /^Show the details/, /^Shoes/),
};
