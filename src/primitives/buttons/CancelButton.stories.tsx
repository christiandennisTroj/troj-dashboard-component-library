import type { Meta, StoryObj } from '@storybook/react'
import CancelButton from './CancelButton'
import DeleteButton from './DeleteButton'
import EditButton from './EditButton'
import CopyButton from './CopyButton'

const meta: Meta<typeof CancelButton> = {
  title: 'Primitives/Buttons/CancelButton',
  component: CancelButton,
  argTypes: { disabled: { control: 'boolean' } },
}

export default meta
type Story = StoryObj<typeof CancelButton>

export const Default:  Story = { args: { onClick: () => {} } }
export const Disabled: Story = { args: { onClick: () => {}, disabled: true } }

export const AllActionButtons: Story = {
  render: () => (
    <div className="flex items-center gap-3 p-4 bg-surface rounded-xl border border-border">
      <span className="text-sm text-content-secondary mr-2">Row actions:</span>
      <EditButton   onClick={() => {}} />
      <CopyButton   value="some-id-123" label="Copy ID" />
      <DeleteButton onClick={() => {}} />
      <CancelButton onClick={() => {}} />
    </div>
  ),
}
