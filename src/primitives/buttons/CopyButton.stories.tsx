import type { Meta, StoryObj } from '@storybook/react'
import CopyButton from './CopyButton'

const meta: Meta<typeof CopyButton> = {
  title: 'Primitives/Buttons/CopyButton',
  component: CopyButton,
  argTypes: { ghost: { control: 'boolean' } },
}

export default meta
type Story = StoryObj<typeof CopyButton>

export const Default: Story = { args: { value: 'model-abc-123' } }
export const WithLabel: Story = { args: { value: 'model-abc-123', label: 'Copy ID' } }
export const Ghost: Story = { args: { value: 'model-abc-123', label: 'Copy', ghost: true } }
