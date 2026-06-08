import type { Meta, StoryObj } from '@storybook/react'
import MetricConfusionMatrix from './MetricConfusionMatrix'

const noop = () => {}

const meta: Meta<typeof MetricConfusionMatrix> = {
  title: 'Metrics/Charts/MetricConfusionMatrix',
  component: MetricConfusionMatrix,
  argTypes: {
    fpRate: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    fnRate: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    sizeLevel: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
}

export default meta
type Story = StoryObj<typeof MetricConfusionMatrix>

export const Default: Story = {
  args: {
    fpRate: 0.08,
    fnRate: 0.11,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
}

export const HighFP: Story = {
  args: {
    fpRate: 0.42,
    fnRate: 0.05,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
}

export const HighFN: Story = {
  args: {
    fpRate: 0.05,
    fnRate: 0.45,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
}

export const Sizes: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-4">
      {(['sm', 'md', 'lg'] as const).map((sz, i) => (
        <MetricConfusionMatrix
          key={sz}
          fpRate={0.08}
          fnRate={0.11}
          index={i}
          sizeLevel={sz}
          showResize={false}
          onCycleSize={noop}
          onResizeDrag={noop}
        />
      ))}
    </div>
  ),
}
