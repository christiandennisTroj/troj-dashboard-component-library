import type { Meta, StoryObj } from '@storybook/react'
import ActivityBadge from './ActivityBadge'

const meta: Meta<typeof ActivityBadge> = {
  title: 'Display/Badges/ActivityBadge',
  component: ActivityBadge,
  argTypes: {
    status: { control: 'select', options: ['active', 'inactive', 'archived'] },
  },
}

export default meta
type Story = StoryObj<typeof ActivityBadge>

export const Active:   Story = { args: { status: 'active' } }
export const Inactive: Story = { args: { status: 'inactive' } }
export const Archived: Story = { args: { status: 'archived' } }
export const Unknown:  Story = { args: { status: 'pending' } }

export const AllStatuses: Story = {
  render: () => (
    <div className="flex gap-2 flex-wrap">
      {['active', 'inactive', 'archived', 'pending'].map(s => (
        <ActivityBadge key={s} status={s} />
      ))}
    </div>
  ),
}
