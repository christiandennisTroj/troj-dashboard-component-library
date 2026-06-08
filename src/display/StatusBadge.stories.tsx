import type { Meta, StoryObj } from '@storybook/react'
import StatusBadge from './StatusBadge'

const meta: Meta<typeof StatusBadge> = {
  title: 'Display/StatusBadge',
  component: StatusBadge,
  argTypes: {
    status: {
      control: 'select',
      options: ['completed', 'running', 'failed', 'pending', 'cancelled', 'started'],
    },
  },
}

export default meta
type Story = StoryObj<typeof StatusBadge>

export const Completed: Story = { args: { status: 'completed' } }
export const Running: Story = { args: { status: 'running' } }
export const Failed: Story = { args: { status: 'failed' } }
export const Pending: Story = { args: { status: 'pending' } }
export const Cancelled: Story = { args: { status: 'cancelled' } }
export const Started: Story = { args: { status: 'started' } }

export const AllStatuses: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      {(['completed', 'running', 'failed', 'pending', 'cancelled', 'started'] as const).map(s => (
        <StatusBadge key={s} status={s} />
      ))}
    </div>
  ),
}
