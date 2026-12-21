import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn, userEvent, within } from 'storybook/test';
import { Judged, type JudgedProps } from './Judged.tsx';

/** The screen with its options kept, as the app keeps them. */
function Choosing({ style: first, ...props }: JudgedProps) {
  const [style, setStyle] = useState(first);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <Judged
        {...props}
        style={style}
        onStyle={(change) => {
          setStyle((now) => ({ ...now, ...change }));
        }}
      />
    </div>
  );
}

const meta = {
  title: 'Screens/Judged',
  component: Judged,
  render: (args) => <Choosing {...args} />,
  args: {
    style: { shoeSchool: 'continental', temperatureMatched: false },
    onStyle: fn(),
    onBack: fn(),
  },
} satisfies Meta<typeof Judged>;

export default meta;
type Story = StoryObj<typeof meta>;

/** On arrival: the classic pairings. */
export const Default: Story = {};

/** Another group open. */
export const Shoes: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /^Shoes/ }));
  },
};

/** Both options changed. */
export const Changed: Story = {
  args: { style: { shoeSchool: 'english', temperatureMatched: true } },
};

export const Dark: Story = { globals: { mode: 'dark' } };

/** Phones: one column. A phone design comes after the desktop build. */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
