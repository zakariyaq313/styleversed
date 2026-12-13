import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent, within } from 'storybook/test';
import { resolve } from '../../engine/resolve.ts';
import type { PieceSlot } from '../../state/answers.ts';
import {
  countText,
  editorRows,
  eventOptions,
  swapOptions,
  swapTitle,
} from '../../state/results.ts';
import {
  askFor,
  findAnswers,
  resultsFor,
  swapsFor,
  WHITE_OXFORD,
  wholeAnswers,
} from '../ResultsScreen/storyEngine.ts';
import { ResultEditor, type OpenSwap } from './ResultEditor.tsx';

const rowsFor = (answers: typeof WHITE_OXFORD) => {
  const best = resultsFor(askFor(answers)).picks[0];
  if (!best) throw new Error('The engine returned nothing.');
  return editorRows(resolve(best.ids), answers);
};

/** A suggested slot's list open on the white Oxford's best match: the first five, or all. */
const openSwap = (slot: PieceSlot, label: string, all = false): OpenSwap => {
  const { best, size, rows } = swapsFor(askFor(WHITE_OXFORD), slot, all ? undefined : 5);
  return {
    slot,
    title: swapTitle(rows.length, size, label),
    options: swapOptions(rows, slot, resolve(best.ids)),
    allLabel: size > rows.length ? `Show all ${countText(size)}` : null,
  };
};

const meta = {
  title: 'Results/ResultEditor',
  component: ResultEditor,
  decorators: [
    (Story) => (
      <div style={{ display: 'flex', padding: 24 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    rows: rowsFor(WHITE_OXFORD),
    event: 'dinner',
    events: eventOptions(),
    onEvent: () => undefined,
    onChange: () => undefined,
    onEditAnswers: () => undefined,
    onStartOver: () => undefined,
    swap: null,
    onSwap: () => undefined,
    onSwapPick: () => undefined,
    onSwapAll: () => undefined,
    onSwapClose: () => undefined,
    style: { shoeSchool: 'continental', temperatureMatched: false },
    onStyle: () => undefined,
    headingId: 'ed-h',
    phone: false,
  },
} satisfies Meta<typeof ResultEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Find: your top, with Change; the rest suggested. */
export const Find: Story = {};

/** Swap open on the shoes: the best five with everything else held, then Show all. */
export const SwapOpen: Story = {
  args: { swap: openSwap('footwear', 'Shoes') },
  decorators: [
    (Story) => (
      <div style={{ paddingBottom: 380 }}>
        <Story />
      </div>
    ),
  ],
};

/** Show all: every option for the jacket, No jacket among them; the list scrolls. */
export const SwapAll: Story = {
  args: { swap: openSwap('layer', 'Jacket', true) },
  decorators: [
    (Story) => (
      <div style={{ paddingBottom: 480 }}>
        <Story />
      </div>
    ),
  ],
};

/** Style options open: the English school chosen, temperature matching on. */
export const StyleOptionsOpen: Story = {
  args: { style: { shoeSchool: 'english', temperatureMatched: true } },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Style options' }));
  },
};

/** Your own colour, named by its description. */
export const OwnColour: Story = {
  args: {
    rows: rowsFor(
      findAnswers({
        top: {
          garmentId: 'ocbd',
          color: { kind: 'custom', oklch: [0.42, 0.13, 20], pairedAs: 'burgundy' },
        },
      }),
    ),
  },
};

/** Whole outfits for a job interview: every piece suggested, a suit as one row. */
export const WholeWithSuit: Story = {
  args: { rows: rowsFor(wholeAnswers('interview')), event: 'interview' },
};

/** No jacket suggested: the row says so, its chip dashed. */
export const NoJacket: Story = {
  args: { rows: rowsFor(wholeAnswers('home')), event: 'home' },
};

/** Phones: no panel; it follows the alternatives. */
export const Phone: Story = {
  args: { phone: true },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};

/** Phones: Swap opens a bottom sheet. */
export const PhoneSwap: Story = {
  args: { phone: true, swap: openSwap('footwear', 'Shoes') },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
