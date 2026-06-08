import type { Meta, StoryObj } from '@storybook/react'
import Button from './Button'

const meta: Meta<typeof Button> = {
  title: 'Primitives/Button',
  component: Button,
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost', 'danger', 'accent', 'success', 'info', 'pink'],
    },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
  },
}

export default meta
type Story = StoryObj<typeof Button>

export const Primary: Story = { args: { children: 'Button', variant: 'primary' } }
export const Secondary: Story = { args: { children: 'Button', variant: 'secondary' } }
export const Ghost: Story = { args: { children: 'Button', variant: 'ghost' } }
export const Danger: Story = { args: { children: 'Delete', variant: 'danger' } }
export const Accent: Story = { args: { children: 'Button', variant: 'accent' } }
export const Success: Story = { args: { children: 'Saved', variant: 'success' } }
export const Info: Story = { args: { children: 'Info', variant: 'info' } }
export const Pink: Story = { args: { children: 'Button', variant: 'pink' } }
export const Disabled: Story = { args: { children: 'Disabled', variant: 'primary', disabled: true } }

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      {(['primary', 'secondary', 'ghost', 'danger', 'accent', 'success', 'info', 'pink'] as const).map(v => (
        <Button key={v} variant={v}>{v}</Button>
      ))}
    </div>
  ),
}
