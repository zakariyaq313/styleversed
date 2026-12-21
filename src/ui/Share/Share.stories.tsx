import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { resolve } from '../../engine/resolve.ts';
import { themeFor, themeItems } from '../../theme/deriveTheme.ts';
import { Button } from '../parts/Button/Button.tsx';
import { Share, type Shared, type ShareProps } from './Share.tsx';

const outfit = resolve({
  layer: ['unstructured-blazer', 'olive'],
  top: ['ocbd', 'light-blue'],
  bottom: ['wool-trousers', 'mid-grey'],
  footwear: ['penny-loafer', 'espresso'],
});
const shared: Shared = {
  card: {
    outfit,
    name: 'Balanced Neutrals',
    effect: 'Easy contrast',
    event: 'friends',
    level: 3,
    classic: true,
    ground: themeFor(themeItems(outfit)).light.tokens.stage,
  },
  link: 'https://example.com/?s=result&ev=friends&o=layer:unstructured-blazer.olive',
  file: 'styleversed-balanced-neutrals.png',
};

/** The dialog open, and a button to open it again. */
function Opening({ shared: first, onClose, ...props }: ShareProps) {
  const [now, setNow] = useState(first);
  return (
    <main style={{ minHeight: '100dvh', padding: 32 }}>
      <Button
        icon="share"
        onClick={() => {
          setNow(first);
        }}
      >
        Share
      </Button>
      <Share
        {...props}
        shared={now}
        onClose={() => {
          setNow(null);
          onClose();
        }}
      />
    </main>
  );
}

const meta = {
  title: 'Screens/Share',
  component: Share,
  render: (args) => <Opening {...args} />,
  args: { shared, onClose: fn() },
} satisfies Meta<typeof Share>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The card, the link and the download. */
export const Default: Story = {};

/** The card takes a moment the first time: its place is kept, and the link already works. */
export const Drawing: Story = { args: { paint: () => new Promise(() => undefined) } };

/** The figure's photos didn't load. The link still works. */
export const Failed: Story = { args: { paint: () => Promise.reject(new Error('Offline')) } };

export const Dark: Story = { globals: { mode: 'dark' } };

/** Phones: one column. A phone design comes after the desktop build. */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
