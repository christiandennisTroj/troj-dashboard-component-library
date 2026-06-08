import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import Toggle from './Toggle'

const meta: Meta<typeof Toggle> = {
  title: 'Primitives/Controls/Toggle',
  component: Toggle,
}

export default meta
type Story = StoryObj<typeof Toggle>

function ToggleDemo() {
  const [on, setOn] = useState(false)
  return (
    <div className="flex items-center gap-3">
      <Toggle checked={on} onChange={() => setOn(v => !v)} />
      <span className="text-sm text-content-secondary">{on ? 'Enabled' : 'Disabled'}</span>
    </div>
  )
}

export const Default: Story = { render: () => <ToggleDemo /> }
export const On: Story  = { render: () => <Toggle checked={true}  onChange={() => {}} /> }
export const Off: Story = { render: () => <Toggle checked={false} onChange={() => {}} /> }
