import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import SearchBar from './SearchBar'

const meta: Meta<typeof SearchBar> = {
  title: 'Inputs/Search/SearchBar',
  component: SearchBar,
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    placeholder: { control: 'text' },
  },
}

export default meta
type Story = StoryObj<typeof SearchBar>

function SearchDemo({ placeholder = 'Search models…', size = 'md' as 'sm' | 'md' | 'lg' }) {
  const [value, setValue] = useState('')
  return (
    <div className="w-72">
      <SearchBar value={value} onChange={setValue} placeholder={placeholder} size={size} />
      {value && <p className="mt-2 text-xs text-content-secondary">Query: "{value}"</p>}
    </div>
  )
}

export const Default: Story = { render: () => <SearchDemo /> }
export const Small:   Story = { render: () => <SearchDemo size="sm" placeholder="Search…" /> }
export const Large:   Story = { render: () => <SearchDemo size="lg" placeholder="Search datasets…" /> }
