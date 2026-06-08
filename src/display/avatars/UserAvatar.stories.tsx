import type { Meta, StoryObj } from '@storybook/react'
import UserAvatar from './UserAvatar'

const meta: Meta<typeof UserAvatar> = {
  title: 'Display/Avatars/UserAvatar',
  component: UserAvatar,
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg', 'xl'] },
  },
}

export default meta
type Story = StoryObj<typeof UserAvatar>

export const Initials: Story = { args: { name: 'Christian Dennis', size: 'md' } }
export const WithImage: Story = { args: { name: 'Alice Xu', avatarUrl: 'https://i.pravatar.cc/80?img=5', size: 'md' } }
export const Small:  Story = { args: { name: 'Bob James', size: 'sm' } }
export const Large:  Story = { args: { name: 'Carla Reyes', size: 'lg' } }
export const XLarge: Story = { args: { name: 'Dan Park', size: 'xl' } }
export const BrokenUrl: Story = { args: { name: 'Eve Tran', avatarUrl: 'https://broken.invalid/img.jpg', size: 'md' } }

export const SizeScale: Story = {
  render: () => (
    <div className="flex items-end gap-4">
      <div className="flex flex-col items-center gap-1">
        <UserAvatar name="AB" size="sm" />
        <span className="text-xs text-content-muted">sm</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <UserAvatar name="AB" size="md" />
        <span className="text-xs text-content-muted">md</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <UserAvatar name="AB" size="lg" />
        <span className="text-xs text-content-muted">lg</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <UserAvatar name="AB" size="xl" />
        <span className="text-xs text-content-muted">xl</span>
      </div>
    </div>
  ),
}
