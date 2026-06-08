import type { Meta, StoryObj } from '@storybook/react'
import FullscreenButton from './FullscreenButton'

const meta: Meta<typeof FullscreenButton> = {
  title: 'Primitives/Buttons/FullscreenButton',
  component: FullscreenButton,
  argTypes: { size: { control: 'number' } },
}

export default meta
type Story = StoryObj<typeof FullscreenButton>

export const Default: Story = { args: { size: 15 } }
export const Large: Story = { args: { size: 20 } }
