import type { Meta, StoryObj } from '@storybook/react'
import MetricDonut from './MetricDonut'

const noop = () => {}

const meta: Meta<typeof MetricDonut> = {
  title: 'Metrics/Charts/MetricDonut',
  component: MetricDonut,
  argTypes: {
    sizeLevel: { control: 'select', options: ['sm', 'md', 'lg'] },
    value: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
  },
}

export default meta
type Story = StoryObj<typeof MetricDonut>

export const Default: Story = {
  args: {
    metricKey: 'auc_roc',
    value: 0.912,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
  decorators: [(Story) => <div style={{ height: 260 }}><Story /></div>],
}

export const Warning: Story = {
  args: {
    metricKey: 'f1',
    value: 0.61,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
  decorators: [(Story) => <div style={{ height: 260 }}><Story /></div>],
}

export const Danger: Story = {
  args: {
    metricKey: 'accuracy',
    value: 0.28,
    index: 0,
    sizeLevel: 'md',
    showResize: false,
    onCycleSize: noop,
    onResizeDrag: noop,
  },
  decorators: [(Story) => <div style={{ height: 260 }}><Story /></div>],
}

export const Sizes: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-4">
      {(['sm', 'md', 'lg'] as const).map((sz, i) => (
        <div key={sz} style={{ height: sz === 'lg' ? 320 : sz === 'md' ? 260 : 180 }}>
          <MetricDonut
            metricKey="auc_roc"
            value={0.874}
            index={i}
            sizeLevel={sz}
            showResize={false}
            onCycleSize={noop}
            onResizeDrag={noop}
          />
        </div>
      ))}
    </div>
  ),
}
