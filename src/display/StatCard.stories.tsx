import type { Meta, StoryObj } from '@storybook/react'
import { Activity } from 'lucide-react'
import StatCard from './StatCard'

const meta: Meta<typeof StatCard> = {
  title: 'Display/StatCard',
  component: StatCard,
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'success', 'running', 'warning', 'danger'],
    },
  },
}

export default meta
type Story = StoryObj<typeof StatCard>

export const Default: Story = { args: { label: 'Total Models', value: 42, icon: <Activity size={18} /> } }
export const Success: Story = { args: { label: 'Completed', value: 38, icon: <Activity size={18} />, variant: 'success' } }
export const Running: Story = { args: { label: 'Running', value: 3, icon: <Activity size={18} />, variant: 'running' } }
export const Warning: Story = { args: { label: 'Pending', value: 1, icon: <Activity size={18} />, variant: 'warning' } }
export const Danger: Story = { args: { label: 'Failed', value: 2, icon: <Activity size={18} />, variant: 'danger' } }

export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-4">
      {(['default', 'success', 'running', 'warning', 'danger'] as const).map(v => (
        <StatCard key={v} label={v} value={42} icon={<Activity size={18} />} variant={v} />
      ))}
    </div>
  ),
}
