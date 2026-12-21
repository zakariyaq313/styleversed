import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { focusFirst } from '../storyKit.tsx';
import { Switch } from './Switch.tsx';

const meta = {
  title: 'Parts/Switch',
  component: Switch,
  decorators: [
    (Story) => (
      <div style={{ padding: 32, maxWidth: 420 }}>
        <Story />
      </div>
    ),
  ],
  args: { label: 'Single-key shortcuts', checked: false, onChange: fn() },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};

export const On: Story = { args: { checked: true } };

/** With a line under the label, on a card of settings. */
export const WithHint: Story = {
  args: { label: 'Match warm and cool tones', hint: 'Weakly sourced, off by default.' },
};

export const Unavailable: Story = { args: { unavailable: true } };

export const Focused: Story = { play: focusFirst('button') };

/** Try it: the label and the track are one target. */
export const Interactive: Story = {
  render: function Render(args) {
    const [checked, setChecked] = useState(true);
    return <Switch {...args} checked={checked} onChange={setChecked} />;
  },
};
