import type { Meta, StoryObj } from '@storybook/react'
import MetricCard from './MetricCard'

const noop = () => {}

const meta: Meta<typeof MetricCard> = {
  title: 'Metrics/Card/MetricCard',
  component: MetricCard,
  argTypes: {
    sizeLevel: { control: 'select', options: ['sm', 'md', 'lg'] },
    showResize: { control: 'boolean' },
    value: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
  },
}

export default meta
type Story = StoryObj<typeof MetricCard>

export const Accuracy: Story = {
  args: {
    metricKey: 'accuracy',
    value: 0.923,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
}

export const F1Score: Story = {
  args: {
    metricKey: 'f1',
    value: 0.741,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
}

export const LowValue: Story = {
  args: {
    metricKey: 'precision',
    value: 0.312,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
}

export const Sizes: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-4" style={{ height: 220 }}>
      {(['sm', 'md', 'lg'] as const).map((sz, i) => (
        <MetricCard
          key={sz}
          metricKey="f1"
          value={0.874}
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

export const QualityLevels: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-4" style={{ height: 200 }}>
      {[0.95, 0.68, 0.32].map((v, i) => (
        <MetricCard
          key={v}
          metricKey="accuracy"
          value={v}
          index={i}
          sizeLevel="md"
          showResize={false}
          onCycleSize={noop}
          onResizeDrag={noop}
        />
      ))}
    </div>
  ),
}
