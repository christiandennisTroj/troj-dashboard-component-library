import type { Meta, StoryObj } from '@storybook/react'
import MetricDonutPair from './MetricDonutPair'

const noop = () => {}

const meta: Meta<typeof MetricDonutPair> = {
  title: 'Metrics/Charts/MetricDonutPair',
  component: MetricDonutPair,
  argTypes: {
    sizeLevel: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
}

export default meta
type Story = StoryObj<typeof MetricDonutPair>

export const Default: Story = {
  args: {
    keys: ['precision', 'recall'],
    values: { precision: 0.887, recall: 0.861 },
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
  decorators: [(Story) => <div style={{ height: 260 }}><Story /></div>],
}

export const F1AndAccuracy: Story = {
  args: {
    keys: ['f1', 'accuracy'],
    values: { f1: 0.741, accuracy: 0.923 },
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
  decorators: [(Story) => <div style={{ height: 260 }}><Story /></div>],
}

export const MixedQuality: Story = {
  args: {
    keys: ['precision', 'recall'],
    values: { precision: 0.91, recall: 0.38 },
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
  decorators: [(Story) => <div style={{ height: 260 }}><Story /></div>],
}
