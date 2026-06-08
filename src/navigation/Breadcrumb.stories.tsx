import type { Meta, StoryObj } from '@storybook/react'
import { MemoryRouter } from 'react-router-dom'
import Breadcrumb from './Breadcrumb'

const meta: Meta<typeof Breadcrumb> = {
  title: 'Navigation/Breadcrumb',
  component: Breadcrumb,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof Breadcrumb>

export const SingleLevel: Story = {
  args: { items: [{ label: 'Models' }] },
}

export const TwoLevels: Story = {
  args: {
    items: [
      { label: 'Models', href: '/models' },
      { label: 'roberta-base' },
    ],
  },
}

export const DeepPath: Story = {
  args: {
    items: [
      { label: 'Eval Sessions', href: '/eval-sessions' },
      { label: 'Session 2024-06', href: '/eval-sessions/abc123' },
      { label: 'Run #42' },
    ],
  },
}
