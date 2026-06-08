import type { Meta, StoryObj } from '@storybook/react'
import LoadingGrid from './LoadingGrid'

const meta: Meta<typeof LoadingGrid> = {
  title: 'Feedback/Skeletons/LoadingGrid',
  component: LoadingGrid,
}

export default meta
type Story = StoryObj<typeof LoadingGrid>

export const Default: Story = {}
