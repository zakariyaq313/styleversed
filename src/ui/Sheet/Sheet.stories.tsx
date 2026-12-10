import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Sheet } from './Sheet.tsx';

/** The phone bottom sheet, open, with a button that reopens it after Done or Escape. */
function Live({ title }: { title: string }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ padding: 24, minHeight: 600 }}>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
      >
        Open the sheet
      </button>
      <Sheet
        open={open}
        title={title}
        onClose={() => {
          setOpen(false);
        }}
      >
        <p style={{ margin: 0 }}>
          The content scrolls inside the panel; the page behind stays put and can’t be reached.
        </p>
      </Sheet>
    </div>
  );
}

const meta = {
  title: 'Steps/Sheet',
  component: Live,
  args: { title: 'Colour for your casual shirt' },
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
} satisfies Meta<typeof Live>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Open: the title, Done, and the content. Escape, Done or a tap on the scrim closes it. */
export const Open: Story = {};
