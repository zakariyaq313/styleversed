import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { SiteHeader } from './SiteHeader.tsx';

const meta = {
  title: 'Screens/SiteHeader',
  component: SiteHeader,
  args: { onHome: fn(), onJudged: fn(), onSaved: fn() },
} satisfies Meta<typeof SiteHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Phones: the links drop under the name where they don't fit beside it. */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
