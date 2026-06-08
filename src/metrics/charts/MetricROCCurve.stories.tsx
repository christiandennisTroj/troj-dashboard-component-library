import type { Meta, StoryObj } from '@storybook/react'
import MetricROCCurve from './MetricROCCurve'

const noop = () => {}

const meta: Meta<typeof MetricROCCurve> = {
  title: 'Metrics/Charts/MetricROCCurve',
  component: MetricROCCurve,
  argTypes: {
    value: { control: { type: 'range', min: 0.5, max: 1, step: 0.01 } },
    sizeLevel: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
}

export default meta
type Story = StoryObj<typeof MetricROCCurve>

export const Excellent: Story = {
  args: {
    value: 0.97,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
  decorators: [(Story) => <div style={{ height: 280 }}><Story /></div>],
}

export const Good: Story = {
  args: {
    value: 0.82,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
  decorators: [(Story) => <div style={{ height: 280 }}><Story /></div>],
}

export const Poor: Story = {
  args: {
    value: 0.57,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
  decorators: [(Story) => <div style={{ height: 280 }}><Story /></div>],
}
