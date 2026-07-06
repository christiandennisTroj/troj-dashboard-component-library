import type { Meta, StoryObj } from '@storybook/react'
import MetricConfusionMatrix from './MetricConfusionMatrix'

const noop = () => {}

const meta: Meta<typeof MetricConfusionMatrix> = {
  title: 'Metrics/Charts/MetricConfusionMatrix',
  component: MetricConfusionMatrix,
  argTypes: {
    tp: { control: { type: 'number', min: 0 } },
    tn: { control: { type: 'number', min: 0 } },
    fp: { control: { type: 'number', min: 0 } },
    fn: { control: { type: 'number', min: 0 } },
    sizeLevel: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
}

export default meta
type Story = StoryObj<typeof MetricConfusionMatrix>

export const Default: Story = {
  args: {
    tp: 460,
    tn: 412,
    fp: 40,
    fn: 55,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
}

export const HighFP: Story = {
  args: {
    tp: 300,
    tn: 260,
    fp: 210,
    fn: 25,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
}

export const HighFN: Story = {
  args: {
    tp: 260,
    tn: 470,
    fp: 25,
    fn: 225,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
}

export const Estimated: Story = {
  args: {
    tp: 460,
    tn: 412,
    fp: 40,
    fn: 55,
    quality: 'estimated',
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
}

export const Unavailable: Story = {
  args: {
    tp: 0,
    tn: 0,
    fp: 0,
    fn: 0,
    quality: 'unavailable',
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
          tp={460}
          tn={412}
          fp={40}
          fn={55}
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
