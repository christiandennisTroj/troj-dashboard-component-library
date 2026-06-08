import type { Meta, StoryObj } from '@storybook/react'
import LoadingTableSkeleton from './LoadingTableSkeleton'

const meta: Meta<typeof LoadingTableSkeleton> = {
  title: 'Feedback/Skeletons/LoadingTableSkeleton',
  component: LoadingTableSkeleton,
  argTypes: { rows: { control: 'number' } },
}

export default meta
type Story = StoryObj<typeof LoadingTableSkeleton>

export const Default: Story = {}
export const ThreeRows: Story = { args: { rows: 3 } }
export const TenRows: Story   = { args: { rows: 10 } }
