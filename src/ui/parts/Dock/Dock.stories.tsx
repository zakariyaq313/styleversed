import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button.tsx';
import { Dock } from './Dock.tsx';

/** A phone screen whose main button stays at the bottom, whatever is scrolled. */
function Screen() {
  return (
    <main
      style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh', padding: '0 20px' }}
    >
      <h1 style={{ font: 'var(--type-d2)' }}>Where are you going?</h1>
      <p style={{ flex: 1, font: 'var(--type-body)' }}>The screen’s questions go here.</p>
      <Dock>
        <Button iconEnd="arrow-right">Next</Button>
      </Dock>
    </main>
  );
}

const meta = {
  title: 'Parts/Dock',
  component: Screen,
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
  // A screen's height: on the docs page it gets a frame of its own, the size of a phone.
  parameters: { docs: { story: { inline: false, height: '640px' } } },
} satisfies Meta<typeof Screen>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The bar at the bottom with a screen's main button, in reach of the thumb. */
export const WithAButton: Story = {};
