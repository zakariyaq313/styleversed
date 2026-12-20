import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { LinkButton } from '../LinkButton/LinkButton.tsx';
import { Reveal } from './Reveal.tsx';

function Example({ start }: { start: boolean }) {
  const [open, setOpen] = useState(start);
  return (
    <div style={{ padding: 32, maxWidth: 520, color: 'var(--ink)' }}>
      <LinkButton
        onClick={() => {
          setOpen((now) => !now);
        }}
      >
        Why this works
      </LinkButton>
      <Reveal id="reveal" open={open}>
        <p style={{ paddingTop: 12 }}>
          The shoes are the darkest thing on, so they anchor the outfit. Navy goes with nearly every
          neutral.
        </p>
      </Reveal>
    </div>
  );
}

const meta = {
  title: 'Parts/Reveal',
  component: Example,
  args: { start: true },
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Open. Press the link to close it: it shrinks to nothing and takes its content with it. */
export const Open: Story = {};

/** Closed, its content is hidden from screen readers too. */
export const Closed: Story = { args: { start: false } };
