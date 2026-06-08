import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import Drawer from './Drawer'
import Button from '../buttons/Button'

const meta: Meta<typeof Drawer> = {
  title: 'Primitives/Overlays/Drawer',
  component: Drawer,
}

export default meta
type Story = StoryObj<typeof Drawer>

function DrawerDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open Drawer</Button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Details Panel">
        <div className="flex flex-col gap-4">
          <p className="text-content-secondary text-sm">Drawer content goes here.</p>
          <div className="h-px bg-border" />
          <p className="text-content-secondary text-sm">Add any detail view, form, or metadata panel.</p>
        </div>
      </Drawer>
    </>
  )
}

export const Default: Story = { render: () => <DrawerDemo /> }
