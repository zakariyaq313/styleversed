import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { focusFirst } from '../storyKit.tsx';
import { SearchField } from './SearchField.tsx';

/** It sits in the editor's white strip (canvas FD3), so the stories put it there. */
const meta = {
  title: 'Parts/SearchField',
  component: SearchField,
  decorators: [
    (Story) => (
      <div style={{ padding: 32 }}>
        <div
          style={{
            background: 'var(--surface-raised)',
            borderRadius: 18,
            padding: 8,
            maxWidth: 360,
          }}
        >
          <Story />
        </div>
      </div>
    ),
  ],
  args: {
    label: 'Search colours for chinos',
    placeholder: 'Search a colour',
    value: '',
    onChange: fn(),
  },
} satisfies Meta<typeof SearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Typed: Story = { args: { value: 'maroon' } };

export const Focused: Story = { play: focusFirst('input') };

export const Interactive: Story = {
  render: function Render(args) {
    const [value, setValue] = useState('');
    return <SearchField {...args} value={value} onChange={setValue} />;
  },
};
