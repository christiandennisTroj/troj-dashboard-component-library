import type { Meta, StoryObj } from '@storybook/react'
import EmptyState from './EmptyState'

const meta: Meta<typeof EmptyState> = {
  title: 'Feedback/EmptyState',
  component: EmptyState,
}

export default meta
type Story = StoryObj<typeof EmptyState>

export const Default: Story = { args: { label: 'No models found' } }
export const Datasets: Story = { args: { label: 'No datasets found' } }
export const Results: Story = { args: { label: 'No results match your filters' } }
