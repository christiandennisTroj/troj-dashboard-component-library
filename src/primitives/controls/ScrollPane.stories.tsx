import type { Meta, StoryObj } from '@storybook/react'
import ScrollPane from './ScrollPane'

const meta: Meta<typeof ScrollPane> = {
  title: 'Primitives/Controls/ScrollPane',
  component: ScrollPane,
}

export default meta
type Story = StoryObj<typeof ScrollPane>

export const Default: Story = {
  render: () => (
    <ScrollPane className="h-48 border border-border rounded-lg">
      {Array.from({ length: 20 }, (_, i) => (
        <div key={i} className="px-4 py-2 text-sm text-content border-b border-border last:border-0">
          Row item {i + 1}
        </div>
      ))}
    </ScrollPane>
  ),
}

export const Narrow: Story = {
  render: () => (
    <ScrollPane className="h-32 w-64 border border-border rounded-lg">
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className="px-3 py-2 text-sm text-content">
          Long content item that may overflow the fixed-width container — row {i + 1}
        </div>
      ))}
    </ScrollPane>
  ),
}
