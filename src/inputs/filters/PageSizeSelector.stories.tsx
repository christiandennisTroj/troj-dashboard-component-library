import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import PageSizeSelector from './PageSizeSelector'

const meta: Meta<typeof PageSizeSelector> = {
  title: 'Inputs/Filters/PageSizeSelector',
  component: PageSizeSelector,
}

export default meta
type Story = StoryObj<typeof PageSizeSelector>

function PageSizeDemo() {
  const [size, setSize] = useState(25)
  return (
    <div className="flex items-center gap-3">
      <PageSizeSelector pageSize={size} onChange={setSize} />
      <span className="text-sm text-content-secondary">Showing {size} rows per page</span>
    </div>
  )
}

export const Default: Story = { render: () => <PageSizeDemo /> }
export const CustomOptions: Story = {
  render: () => {
    const [size, setSize] = useState(10)
    return <PageSizeSelector pageSize={size} onChange={setSize} options={[10, 20, 50, 100]} />
  },
}
