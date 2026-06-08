import type { Meta, StoryObj } from '@storybook/react'
import LoadingDetailSkeleton from './LoadingDetailSkeleton'

const meta: Meta<typeof LoadingDetailSkeleton> = {
  title: 'Feedback/Skeletons/LoadingDetailSkeleton',
  component: LoadingDetailSkeleton,
  argTypes: { statCols: { control: 'number' } },
}

export default meta
type Story = StoryObj<typeof LoadingDetailSkeleton>

export const Default: Story = {}
export const ThreeStats: Story = { args: { statCols: 3 } }
export const FiveStats:  Story = { args: { statCols: 5 } }
