import type { Meta, StoryObj } from '@storybook/react'
import { Trash2, Pencil, X, Plus, Download } from 'lucide-react'
import IconButton from './IconButton'

const meta: Meta<typeof IconButton> = {
  title: 'Primitives/Buttons/IconButton',
  component: IconButton,
  argTypes: {
    variant: { control: 'select', options: ['default', 'danger'] },
    disabled: { control: 'boolean' },
  },
}

export default meta
type Story = StoryObj<typeof IconButton>

export const Default: Story = { args: { icon: Pencil, onClick: () => {}, title: 'Edit' } }
export const Danger: Story = { args: { icon: Trash2, onClick: () => {}, title: 'Delete', variant: 'danger' } }
export const Disabled: Story = { args: { icon: Download, onClick: () => {}, title: 'Download', disabled: true } }

export const AllVariants: Story = {
  render: () => (
    <div className="flex gap-3">
      <IconButton icon={Pencil}   onClick={() => {}} title="Edit"    variant="default" />
      <IconButton icon={Trash2}   onClick={() => {}} title="Delete"  variant="danger"  />
      <IconButton icon={X}        onClick={() => {}} title="Close"   variant="default" />
      <IconButton icon={Plus}     onClick={() => {}} title="Add"     variant="default" />
      <IconButton icon={Download} onClick={() => {}} title="Download" disabled />
    </div>
  ),
}
