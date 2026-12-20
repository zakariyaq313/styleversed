import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { userEvent, within } from 'storybook/test';
import { GARMENTS } from '../../data/garments.ts';
import type { ColorRef } from '../../state/answers.ts';
import { ColorPicker } from './ColorPicker.tsx';

/** The picker's content on its raised panel, live: choices update the current colour. */
function Live({
  garmentId,
  initial,
  allowAny,
}: {
  garmentId: string;
  initial: ColorRef | null;
  allowAny: boolean;
}) {
  const [current, setCurrent] = useState(initial);
  const garment = GARMENTS.find((g) => g.id === garmentId);
  if (!garment) return null;
  return (
    <div style={{ padding: 'clamp(12px, 4vw, 32px)' }}>
      <div
        role="dialog"
        aria-label={`Colour for your ${garment.name.toLowerCase()}`}
        style={{
          width: 'min(460px, 100%)',
          padding: 18,
          borderRadius: 22,
          border: '1px solid var(--border)',
          background: 'var(--surface-raised)',
        }}
      >
        <ColorPicker
          garment={garment}
          current={current}
          allowAny={allowAny}
          focusSearch={false}
          onChoose={(c) => {
            setCurrent(c);
          }}
        />
      </div>
    </div>
  );
}

const meta = {
  title: 'Steps/ColorPicker',
  component: Live,
  args: { garmentId: 'ocbd', initial: { kind: 'library', id: 'optic-white' }, allowAny: true },
} satisfies Meta<typeof Live>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The find path: "Any colour", then the usual and less common colours, light to dark. */
export const Grid: Story = {};

/** The check path: no "Any colour"; nothing chosen yet. */
export const NothingChosen: Story = {
  args: { garmentId: 'dress-shirt', initial: null, allowAny: false },
};

/** "Show N more colours" open: the rest of the library under "Not usual for formal shirts". */
export const MoreColours: Story = {
  args: { garmentId: 'dress-shirt' },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', { name: /^Show \d+ more colours/ }),
    );
  },
};

/** A shop's name selects exactly that colour, and the line under the field says so. */
export const SearchByAlias: Story = {
  args: { garmentId: 'dress-shirt' },
  play: async ({ canvasElement }) => {
    await userEvent.type(within(canvasElement).getByRole('searchbox'), 'maroon');
  },
};

/** A family word filters to that family, or shows it as not usual. */
export const SearchByFamily: Story = {
  args: { garmentId: 'dress-shirt' },
  play: async ({ canvasElement }) => {
    await userEvent.type(within(canvasElement).getByRole('searchbox'), 'green');
  },
};

/** Your own colour, chosen earlier: its row leads, and no library swatch is selected. */
export const OwnColour: Story = {
  args: { initial: { kind: 'custom', oklch: [0.38, 0.09, 12], pairedAs: 'burgundy' } },
};

/** "Can't find your colour?": hue, lightness and strength, and a colour code. */
export const Chooser: Story = {
  args: { initial: { kind: 'custom', oklch: [0.38, 0.09, 12], pairedAs: 'burgundy' } },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', { name: 'Can’t find your colour?' }),
    );
  },
};

/** A colour far from every named one asks before it is used. */
export const RoughPairing: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Can’t find your colour?' }));
    const code = canvas.getByRole('textbox', { name: /Colour code/ });
    await userEvent.clear(code);
    await userEvent.type(code, '#00FF00');
    await userEvent.click(canvas.getByRole('button', { name: 'Choose this colour' }));
  },
};

/** Phones: smaller swatches; the same content sits in a bottom sheet. */
export const Phone: Story = {
  tags: ['phone'],
  globals: { viewport: { value: 'phone', isRotated: false } },
};
