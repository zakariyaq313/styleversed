import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import type { ColorRef, PieceChoice, PieceSlot } from '../../state/answers.ts';
import { PieceRow } from './PieceRow.tsx';

interface LiveProps {
  slot: PieceSlot;
  initial: PieceChoice | null;
  need: boolean;
  flagged: boolean;
  suitTrousers?: { color: ColorRef | null };
  suitWorn?: boolean;
  phone: boolean;
}

/** One row of step 3, with its own state. A row is a list item, so it sits in a list here. */
function Live({ slot, initial, need, flagged, suitTrousers, suitWorn, phone }: LiveProps) {
  const [choice, setChoice] = useState(initial);
  return (
    <ol
      aria-label="Your pieces"
      style={{ listStyle: 'none', margin: 0, padding: 24, maxWidth: 1104 }}
    >
      <PieceRow
        slot={slot}
        choice={choice}
        need={need}
        flagged={flagged}
        suitTrousers={suitTrousers}
        suitWorn={suitWorn ?? false}
        phone={phone}
        onGarment={(garmentId) => {
          setChoice(garmentId ? { garmentId, color: null } : null);
        }}
        onColor={(color) => {
          setChoice((c) => (c ? { ...c, color } : c));
        }}
        onRemove={slot === 'layer' ? () => undefined : undefined}
        onSplit={() => undefined}
      />
    </ol>
  );
}

const meta = {
  title: 'Steps/PieceRow',
  component: Live,
  args: { slot: 'top', initial: null, need: false, flagged: false, phone: false },
} satisfies Meta<typeof Live>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Nothing chosen: "Not decided, suggest one", and the colour waits for a garment. */
export const Empty: Story = {};

/** A garment and a library colour. */
export const Chosen: Story = {
  args: { initial: { garmentId: 'ocbd', color: { kind: 'library', id: 'light-blue' } } },
};

/** The check path: the none option says "Choose a top", and a colour is required. */
export const Check: Story = {
  args: { need: true, initial: { garmentId: 'dress-shirt', color: null } },
};

/** Named in a conflict: flagged beside the label. */
export const Flagged: Story = {
  args: {
    slot: 'footwear',
    flagged: true,
    initial: { garmentId: 'oxford', color: { kind: 'library', id: 'black' } },
  },
};

/** The jacket row, with its remove button, holding a suit. */
export const SuitWorn: Story = {
  args: {
    slot: 'layer',
    suitWorn: true,
    initial: { garmentId: 'suit', color: { kind: 'library', id: 'navy' } },
  },
};

/** The bottom row under a suit: locked to its trousers, with "Wear separate trousers". */
export const SuitTrousers: Story = {
  args: { slot: 'bottom', suitTrousers: { color: { kind: 'library', id: 'navy' } } },
};

/** Phones: the row stacks. */
export const Phone: Story = {
  args: {
    phone: true,
    initial: {
      garmentId: 'ocbd',
      color: { kind: 'custom', oklch: [0.45, 0.1, 20], pairedAs: 'burgundy' },
    },
  },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
