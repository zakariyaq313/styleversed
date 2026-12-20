import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn, userEvent, within } from 'storybook/test';
import type { EngineClient } from '../../engine/client.ts';
import type { OutfitIds } from '../../engine/resolve.ts';
import { askOf, START, type Flow } from '../../state/flow.ts';
import { inlineEngine } from '../ResultsScreen/storyEngine.ts';
import { useRanking, type Ranking } from '../useRanking.ts';
import { Result, type ResultActions } from './Result.tsx';

interface SceneProps extends ResultActions {
  flow: Flow;
  /** Stands in for the engine's answer, for the states it rarely gives. */
  ranking?: Ranking;
}

const engine: EngineClient = inlineEngine();

/** The screen with the outfit kept, as the app keeps it, ranked by the real engine. */
function Scene({ flow, ranking, ...actions }: SceneProps) {
  const [outfit, setOutfit] = useState<OutfitIds | null>(flow.outfit);
  const real = useRanking(engine, askOf(flow));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <Result
        {...actions}
        client={engine}
        ranking={ranking ?? real}
        flow={{ ...flow, outfit }}
        mode="light"
        onOutfit={setOutfit}
        onChange={() => undefined}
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
  args: { flow: friends, onSave: fn(), onShare: fn(), onBuild: fn(), onJudged: fn() },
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

/** Phones: one column. A phone design comes after the desktop build. */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
