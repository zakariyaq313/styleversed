import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { focusFirst, swatch } from '../storyKit.tsx';
import { PieceList, PieceListItem, PieceRow } from './PieceRow.tsx';

const meta = {
  title: 'Parts/PieceRow',
  component: PieceRow,
  decorators: [
    (Story) => (
      <div style={{ padding: 32, maxWidth: 440 }}>
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <PieceList label="Your outfit">
      <PieceListItem>
        <PieceRow {...args} />
      </PieceListItem>
    </PieceList>
  ),
  args: {
    slot: 'Jacket',
    piece: { name: 'Olive soft blazer', color: swatch('olive') },
    onOpen: fn(),
  },
} satisfies Meta<typeof PieceRow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A piece you're wearing: its colour, the slot and its name. */
export const Filled: Story = {};

/** A slot the app fills: a plus, "We’ll pick this" and "Add yours". */
export const Empty: Story = { args: { slot: 'Top', piece: undefined } };

export const Focused: Story = { play: focusFirst('button') };

/** The card of four, outside in, a line between each. */
export const List: Story = {
  render: (args) => (
    <PieceList label="Your outfit">
      <PieceListItem>
        <PieceRow
          slot="Jacket"
          piece={{ name: 'Olive soft blazer', color: swatch('olive') }}
          onOpen={args.onOpen}
        />
      </PieceListItem>
      <PieceListItem>
        <PieceRow slot="Top" onOpen={args.onOpen} />
      </PieceListItem>
      <PieceListItem>
        <PieceRow
          slot="Bottom"
          piece={{ name: 'Stone chinos', color: swatch('stone') }}
          onOpen={args.onOpen}
        />
      </PieceListItem>
      <PieceListItem>
        <PieceRow slot="Shoes" onOpen={args.onOpen} />
      </PieceListItem>
    </PieceList>
  ),
};
