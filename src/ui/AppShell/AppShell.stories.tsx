import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { AppShell } from './AppShell.tsx';

const meta = {
  title: 'Shell/AppShell',
  component: AppShell,
  args: {
    mode: 'light',
    lookbookCount: 5,
    onToggleMode: fn(),
    onOpenLookbook: fn(),
    onOpenShortcuts: fn(),
    onStartOver: fn(),
    children: null,
  },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The top bar as it first appears. The toggle offers the other theme. */
export const Default: Story = {};

/** Dark: the toggle shows the sun and offers light. */
export const Dark: Story = {
  args: { mode: 'dark' },
  globals: { mode: 'dark' },
};

/** Nothing saved yet. */
export const EmptyLookbook: Story = {
  args: { lookbookCount: 0 },
};

/** One saved outfit: the button's name reads "1 saved outfit". */
export const OneSaved: Story = {
  args: { lookbookCount: 1 },
};

/** A phone: no shortcuts button, and the count becomes a badge on the Lookbook icon. */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
