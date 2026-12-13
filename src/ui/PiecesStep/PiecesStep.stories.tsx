import type { Meta, StoryObj } from '@storybook/react-vite';
import { useReducer } from 'react';
import { answersReducer, INITIAL_ANSWERS, stepView, type Answers } from '../../state/answers.ts';
import { useIsPhone } from '../useIsPhone.ts';
import { PiecesStep } from './PiecesStep.tsx';

/** Step 3, live: the same reducer as the app, so conflicts and the suit row behave for real. */
function Live({ answers }: { answers: Answers }) {
  const [a, dispatch] = useReducer(answersReducer, answers);
  const view = stepView(a);
  const phone = useIsPhone();
  return (
    <div style={{ padding: 'clamp(16px, 4vw, 48px)', maxWidth: 1104, minHeight: 720 }}>
      <PiecesStep
        pieces={a.pieces}
        need={a.path === 'check'}
        jacket={a.jacket}
        suit={view.suit}
        conflicts={view.conflicts}
        flagged={view.flagged}
        phone={phone}
        onGarment={(slot, garmentId) => {
          dispatch({ type: 'garment', slot, garmentId });
        }}
        onColor={(slot, color) => {
          dispatch({ type: 'color', slot, color });
        }}
        onAddJacket={() => {
          dispatch({ type: 'jacket/add' });
        }}
        onRemoveJacket={() => {
          dispatch({ type: 'jacket/remove' });
        }}
        onSplitSuit={() => {
          dispatch({ type: 'suit/split' });
        }}
        onChangeEvent={() => {
          dispatch({ type: 'back' });
        }}
      />
    </div>
  );
}

const find: Answers = { ...INITIAL_ANSWERS, step: 'pieces', path: 'find', event: 'dinner' };

const meta = {
  title: 'Steps/PiecesStep',
  component: Live,
  args: { answers: find },
} satisfies Meta<typeof Live>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The find path, nothing chosen: every row on "Not decided", colours waiting for a garment. */
export const FindEmpty: Story = {};

const filled: Answers = {
  ...find,
  jacket: true,
  pieces: {
    top: { garmentId: 'ocbd', color: { kind: 'library', id: 'light-blue' } },
    bottom: {
      garmentId: 'chinos',
      color: { kind: 'custom', oklch: [0.62, 0.05, 75], pairedAs: 'khaki' },
    },
    footwear: { garmentId: 'suede-loafer', color: null },
  },
};

const conflict: Answers = {
  ...find,
  pieces: {
    bottom: { garmentId: 'sweatpants', color: { kind: 'library', id: 'charcoal' } },
    footwear: { garmentId: 'oxford', color: { kind: 'library', id: 'black' } },
  },
};

/** Pieces you own, a colour of your own among them, and the jacket row added. */
export const FindFilled: Story = { args: { answers: filled } };

/** The check path: every piece needs a colour, and the none options say "Choose …". */
export const Check: Story = {
  args: {
    answers: {
      ...find,
      path: 'check',
      pieces: { top: { garmentId: 'dress-shirt', color: { kind: 'library', id: 'optic-white' } } },
    },
  },
};

/** A suit fills the bottom row, which offers "Wear separate trousers". */
export const Suit: Story = {
  args: {
    answers: {
      ...find,
      event: 'wedding',
      jacket: true,
      pieces: {
        layer: { garmentId: 'suit', color: { kind: 'library', id: 'navy' } },
        top: { garmentId: 'dress-shirt', color: { kind: 'library', id: 'optic-white' } },
      },
    },
  },
};

/** Pieces that can't share an outfit: the rows are flagged and the alert gives the way out. */
export const Conflict: Story = { args: { answers: conflict } };

/** Phones: each row stacks, and the jacket's remove button sits beside its label. */
export const Phone: Story = {
  args: { answers: filled },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};

/** Phones, with a conflict. */
export const PhoneConflict: Story = {
  args: { answers: conflict },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
