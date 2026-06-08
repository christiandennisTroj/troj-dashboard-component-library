import type { Meta, StoryObj } from '@storybook/react'
import DeleteButton from './DeleteButton'

const meta: Meta<typeof DeleteButton> = {
  title: 'Primitives/Buttons/DeleteButton',
  component: DeleteButton,
  argTypes: { disabled: { control: 'boolean' } },
}

export default meta
type Story = StoryObj<typeof DeleteButton>

export const Default:  Story = { args: { onClick: () => {} } }
export const Disabled: Story = { args: { onClick: () => {}, disabled: true } }
