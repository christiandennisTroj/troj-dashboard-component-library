import type { Meta, StoryObj } from '@storybook/react'
import MetricBarGroup from './MetricBarGroup'

const noop = () => {}

const meta: Meta<typeof MetricBarGroup> = {
  title: 'Metrics/Charts/MetricBarGroup',
  component: MetricBarGroup,
  argTypes: {
    sizeLevel: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
}

export default meta
type Story = StoryObj<typeof MetricBarGroup>

const keys = ['accuracy', 'precision', 'recall']
const values = { accuracy: 0.923, precision: 0.887, recall: 0.861 }

export const Default: Story = {
  args: {
    keys,
    values,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
  decorators: [(Story) => <div style={{ height: 220 }}><Story /></div>],
}

export const Small: Story = {
  args: { keys, values, index: 0, sizeLevel: 'sm', showResize: false, onCycleSize: noop, onResizeDrag: noop },
  decorators: [(Story) => <div style={{ height: 160 }}><Story /></div>],
}

export const Large: Story = {
  args: { keys, values, index: 0, sizeLevel: 'lg', showResize: false, onCycleSize: noop, onResizeDrag: noop },
  decorators: [(Story) => <div style={{ height: 300 }}><Story /></div>],
}

export const LowScores: Story = {
  args: {
    keys,
    values: { accuracy: 0.42, precision: 0.31, recall: 0.58 },
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
  decorators: [(Story) => <div style={{ height: 220 }}><Story /></div>],
}
