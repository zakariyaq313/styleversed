import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { EXAMPLE_OUTFIT } from '../../state/landing.ts';
import { useOutfitTheme } from '../useOutfitTheme.ts';
import { Landing, type LandingProps } from './Landing.tsx';

/** The landing under its outfit's theme, as the app shows it. */
function Themed(props: LandingProps) {
  useOutfitTheme(EXAMPLE_OUTFIT, props.mode);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <Landing {...props} />
    </div>
  );
}

const meta = {
  title: 'Screens/Landing',
  component: Themed,
  args: { mode: 'light', onSuggest: fn(), onExample: fn(), onComplete: fn(), onCheck: fn() },
  render: (args, { globals }) => (
    <Themed {...args} mode={globals['mode'] === 'dark' ? 'dark' : 'light'} />
  ),
} satisfies Meta<typeof Themed>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The promise, the three ways in, and what the engine really suggests for the office. */
export const Default: Story = {};

/** Before the two tools are built: only the main way in. */
export const SuggestOnly: Story = {
  render: ({ onSuggest, onExample }, { globals }) => (
    <Themed
      onSuggest={onSuggest}
      onExample={onExample}
      mode={globals['mode'] === 'dark' ? 'dark' : 'light'}
    />
  ),
};

/** Phones: a row of outfits to swipe, and the three ways in under the thumb (D81). */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
