import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tell } from './Tell.tsx';

const meta = {
  title: 'Parts/Tell',
  component: Tell,
  decorators: [
    (Story) => (
      <div style={{ padding: 32 }}>
        <Story />
      </div>
    ),
  ],
  args: { name: 'Chinos', term: 'Cotton chinos', tell: 'Sturdy cotton and no pressed crease.' },
} satisfies Meta<typeof Tell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Under the garment chips: the plain name, the term, then how to tell it apart. */
export const Default: Story = {};

/** A long tell wraps inside the note. */
export const Long: Story = {
  args: {
    name: 'Formal shirt',
    term: 'Dress shirt',
    tell: 'A stiff collar made for a tie, cuffs that button or take cufflinks, and a smooth, fine weave.',
  },
};
