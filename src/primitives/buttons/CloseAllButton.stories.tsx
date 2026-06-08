import type { Meta, StoryObj } from '@storybook/react'
import CloseAllButton from './CloseAllButton'

const meta: Meta<typeof CloseAllButton> = {
  title: 'Primitives/Buttons/CloseAllButton',
  component: CloseAllButton,
  argTypes: { disabled: { control: 'boolean' } },
}

export default meta
type Story = StoryObj<typeof CloseAllButton>

export const Default:  Story = { args: { onClick: () => {} } }
export const Disabled: Story = { args: { onClick: () => {}, disabled: true } }
