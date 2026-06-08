import type { Meta, StoryObj } from '@storybook/react'
import TagChips from './TagChips'

const meta: Meta<typeof TagChips> = {
  title: 'Display/Tags/TagChips',
  component: TagChips,
  argTypes: { maxVisible: { control: 'number' } },
}

export default meta
type Story = StoryObj<typeof TagChips>

const modelTags  = ['text-generation', 'transformers', 'pytorch', 'en', 'roberta']
const datasetTags = ['image-classification', 'computer-vision', 'imagenet', 'benchmark']

export const Models: Story = {
  args: {
    items: modelTags,
    colorClass: 'text-status-success',
    maxVisible: 3,
  },
}

export const Datasets: Story = {
  args: {
    items: datasetTags,
    colorClass: 'text-status-info',
    maxVisible: 3,
  },
}

export const Warning: Story = {
  args: {
    items: ['pending-review', 'draft'],
    colorClass: 'text-status-warning',
  },
}

export const Overflow: Story = {
  args: {
    items: ['tag-one', 'tag-two', 'tag-three', 'tag-four', 'tag-five', 'tag-six'],
    colorClass: 'text-status-purple',
    maxVisible: 2,
  },
}

export const Empty: Story = {
  args: { items: [], colorClass: 'text-status-success' },
}
