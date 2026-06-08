import type { Meta, StoryObj } from '@storybook/react'
import Chip from './Chip'

const meta: Meta<typeof Chip> = {
  title: 'Display/Chip',
  component: Chip,
}

export default meta
type Story = StoryObj<typeof Chip>

export const Default: Story = { args: { children: 'classifier' } }
export const Accent: Story = { args: { children: 'model', accent: true } }
export const Warning: Story = { args: { children: 'deprecated', warning: true } }
export const Success: Story = { args: { children: 'active', success: true } }

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Chip>default</Chip>
      <Chip accent>accent</Chip>
      <Chip warning>warning</Chip>
      <Chip success>success</Chip>
    </div>
  ),
}
