import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Icon } from '../icons/Icon.tsx';
import { RadioCard } from './RadioCard.tsx';

const meta = {
  title: 'Steps/RadioCard',
  component: RadioCard,
  decorators: [
    (Story) => (
      <div role="radiogroup" aria-label="Example" style={{ padding: 32, maxWidth: 360 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    name: 'example',
    value: 'dinner',
    checked: false,
    onSelect: fn(),
    title: 'Dinner out',
    description: 'A good restaurant, a date',
    footnote: 'Smart casual',
    variant: 'event',
  },
} satisfies Meta<typeof RadioCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An event card, unchosen. */
export const Event: Story = {};

/** Chosen: a 2 px inner ring and a filled tick. */
export const EventChosen: Story = { args: { checked: true } };

/** A path card: an icon tile above the title and an example at the foot. */
export const Path: Story = {
  args: {
    variant: 'path',
    value: 'find',
    title: 'Find what goes with something I own',
    description: 'Pick the pieces you have. We suggest the rest, best first.',
    footnote: 'e.g. a white Oxford shirt',
    icon: <Icon name="search" size={24} />,
    checked: true,
  },
};

/** The wide card for "No particular event". */
export const Wide: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 1040 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    variant: 'wide',
    value: 'none',
    title: 'No particular event',
    description: 'Just show me what goes together, at any level of dress',
    footnote: 'Any occasion',
  },
};
