import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { EXAMPLE_OUTFIT } from '../../state/landing.ts';
import { useOutfitTheme } from '../useOutfitTheme.ts';
import { Landing, type LandingProps } from './Landing.tsx';

/** The landing under its outfit's theme, as the app shows it. */
function Themed({ mode, ...props }: LandingProps & { mode: 'light' | 'dark' }) {
  useOutfitTheme(EXAMPLE_OUTFIT, mode);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <Landing {...props} />
    </div>
  );
}

const meta = {
  title: 'Screens/Landing',
  component: Themed,
  args: { mode: 'light', onSuggest: fn(), onComplete: fn(), onCheck: fn() },
  render: (args, { globals }) => (
    <Themed {...args} mode={globals['mode'] === 'dark' ? 'dark' : 'light'} />
  ),
} satisfies Meta<typeof Themed>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The promise, the three ways in, and what the engine really suggests for drinks with friends. */
export const Default: Story = {};

/** Phones: one column, the words before the outfit. A phone design comes after the desktop build. */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
