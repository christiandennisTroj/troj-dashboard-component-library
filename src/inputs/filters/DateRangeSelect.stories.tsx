import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import DateRangeSelect, { type DateRangeValue, DEFAULT_PRESETS, LAST_USED_PRESETS } from './DateRangeSelect'

const meta: Meta<typeof DateRangeSelect> = {
  title: 'Inputs/Filters/DateRangeSelect',
  component: DateRangeSelect,
}

export default meta
type Story = StoryObj<typeof DateRangeSelect>

function DateDemo({ presets = DEFAULT_PRESETS }: { presets?: { label: string; value: string }[] }) {
  const [value, setValue] = useState<DateRangeValue | undefined>()
  return (
    <div className="flex flex-col gap-2">
      <DateRangeSelect value={value} onChange={setValue} presets={presets} />
      {value && (
        <p className="text-xs text-content-secondary">
          Preset: {value.preset} ·{' '}
          {value.from ? value.from.toLocaleDateString() : '—'} → {value.to ? value.to.toLocaleDateString() : '—'}
        </p>
      )}
    </div>
  )
}

export const Default:       Story = { render: () => <DateDemo /> }
export const LastUsedPresets: Story = { render: () => <DateDemo presets={LAST_USED_PRESETS} /> }
export const CustomPlaceholder: Story = {
  render: () => {
    const [value, setValue] = useState<DateRangeValue | undefined>()
    return <DateRangeSelect value={value} onChange={setValue} placeholder="Created at" />
  },
}
