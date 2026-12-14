import type { Meta, StoryObj } from '@storybook/react-vite';
import { resolve } from '../../engine/resolve.ts';
import { editorRows, eventOptions } from '../../state/results.ts';
import {
  askFor,
  findAnswers,
  resultsFor,
  WHITE_OXFORD,
  wholeAnswers,
} from '../ResultsScreen/storyEngine.ts';
import { ResultEditor } from './ResultEditor.tsx';

const rowsFor = (answers: typeof WHITE_OXFORD) => {
  const best = resultsFor(askFor(answers)).picks[0];
  if (!best) throw new Error('The engine returned nothing.');
  return editorRows(resolve(best.ids), answers);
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
    headingId: 'ed-h',
    phone: false,
  },
} satisfies Meta<typeof ResultEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Find: your top, with Change; the rest suggested. */
export const Find: Story = {};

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
