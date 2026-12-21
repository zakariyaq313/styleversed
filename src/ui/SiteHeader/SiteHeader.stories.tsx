import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { SiteHeader } from './SiteHeader.tsx';

const meta = {
  title: 'Screens/SiteHeader',
  component: SiteHeader,
  args: { onHome: fn(), onJudged: fn(), onSaved: fn(), mode: 'light', onToggleMode: fn() },
} satisfies Meta<typeof SiteHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** On How outfits are judged, its link says so. */
export const Current: Story = { args: { current: 'judged' } };

/** Dark: the switch shows the sun and offers light. */
export const Dark: Story = {
  args: { mode: 'dark' },
  globals: { mode: 'dark' },
};

/** Phones: the links drop under the name where they don't fit beside it. */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
