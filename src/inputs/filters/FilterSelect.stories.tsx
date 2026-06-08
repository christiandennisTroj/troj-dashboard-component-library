import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Tag, Layers, CheckCircle } from 'lucide-react'
import FilterSelect from './FilterSelect'

const meta: Meta<typeof FilterSelect> = {
  title: 'Inputs/Filters/FilterSelect',
  component: FilterSelect,
}

export default meta
type Story = StoryObj<typeof FilterSelect>

const statusOptions = [
  { label: 'Completed', value: 'completed' },
  { label: 'Running',   value: 'running'   },
  { label: 'Failed',    value: 'failed'    },
  { label: 'Pending',   value: 'pending'   },
]

const typeOptions = [
  { label: 'Text',   value: 'text'   },
  { label: 'Vision', value: 'vision' },
  { label: 'Audio',  value: 'audio'  },
]

function FilterDemo() {
  const [status, setStatus] = useState<string | undefined>()
  const [type, setType]     = useState<string | undefined>()
  return (
    <div className="flex gap-2 flex-wrap">
      <FilterSelect
        icon={<CheckCircle size={14} />}
        placeholder="Status"
        value={status}
        onChange={setStatus}
        options={statusOptions}
      />
      <FilterSelect
        icon={<Layers size={14} />}
        placeholder="Type"
        value={type}
        onChange={setType}
        options={typeOptions}
      />
      {(status || type) && (
        <p className="text-xs text-content-secondary self-center">
          status={status ?? 'all'} · type={type ?? 'all'}
        </p>
      )}
    </div>
  )
}

export const Default: Story = { render: () => <FilterDemo /> }

export const Single: Story = {
  render: () => {
    const [val, setVal] = useState<string | undefined>()
    return (
      <FilterSelect
        icon={<Tag size={14} />}
        placeholder="Use Case"
        value={val}
        onChange={setVal}
        options={[
          { label: 'Classification', value: 'classification' },
          { label: 'Detection',      value: 'detection'      },
          { label: 'Segmentation',   value: 'segmentation'   },
        ]}
      />
    )
  },
}
