import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import Modal from './Modal'
import Button from '../buttons/Button'

const meta: Meta<typeof Modal> = {
  title: 'Primitives/Overlays/Modal',
  component: Modal,
  argTypes: {
    align: { control: 'select', options: ['center', 'top'] },
    size:  { control: 'select', options: ['md', 'lg'] },
  },
}

export default meta
type Story = StoryObj<typeof Modal>

function ModalDemo({ align = 'center', size = 'md' }: { align?: 'center' | 'top'; size?: 'md' | 'lg' }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open Modal</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Example Modal" align={align} size={size}>
        <p className="text-content-secondary text-sm">This is the modal body. Add any content here.</p>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="primary" onClick={() => setOpen(false)}>Confirm</Button>
        </div>
      </Modal>
    </>
  )
}

export const Default: Story = { render: () => <ModalDemo /> }
export const TopAlign: Story = { render: () => <ModalDemo align="top" /> }
export const Large: Story = { render: () => <ModalDemo size="lg" /> }
