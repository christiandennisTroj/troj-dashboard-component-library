import type { Meta, StoryObj } from '@storybook/react'
import { Database, Cpu, FlaskConical, Users, Shield } from 'lucide-react'
import PageIcon from './PageIcon'

const meta: Meta<typeof PageIcon> = {
  title: 'Display/Icons/PageIcon',
  component: PageIcon,
}

export default meta
type Story = StoryObj<typeof PageIcon>

export const Models:   Story = { args: { icon: <Cpu size={20} className="text-accent" /> } }
export const Datasets: Story = { args: { icon: <Database size={20} className="text-accent" /> } }
export const Lab:      Story = { args: { icon: <FlaskConical size={20} className="text-accent" /> } }
export const UsersIcon: Story = { args: { icon: <Users size={20} className="text-accent" /> } }
export const Admin:    Story = { args: { icon: <Shield size={20} className="text-accent" /> } }

export const AllIcons: Story = {
  render: () => (
    <div className="flex gap-4">
      <div className="flex flex-col items-center gap-2">
        <PageIcon icon={<Cpu size={20} className="text-accent" />} />
        <span className="text-xs text-content-muted">Models</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <PageIcon icon={<Database size={20} className="text-accent" />} />
        <span className="text-xs text-content-muted">Datasets</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <PageIcon icon={<FlaskConical size={20} className="text-accent" />} />
        <span className="text-xs text-content-muted">Lab</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <PageIcon icon={<Users size={20} className="text-accent" />} />
        <span className="text-xs text-content-muted">Users</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <PageIcon icon={<Shield size={20} className="text-accent" />} />
        <span className="text-xs text-content-muted">Admin</span>
      </div>
    </div>
  ),
}
