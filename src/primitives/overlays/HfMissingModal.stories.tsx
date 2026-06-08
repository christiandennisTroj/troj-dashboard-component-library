import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import HfMissingModal from './HfMissingModal'
import Button from '../buttons/Button'

const meta: Meta<typeof HfMissingModal> = {
  title: 'Primitives/Overlays/HfMissingModal',
  component: HfMissingModal,
}

export default meta
type Story = StoryObj<typeof HfMissingModal>

const MISSING_IDS = ['TrojAI/model-abc', 'TrojAI/model-xyz', 'TrojAI/old-classifier']

function HfMissingDemo() {
  const [open, setOpen]         = useState(false)
  const [loading, setLoading]   = useState(false)

  const simulate = async (label: string) => {
    setLoading(true)
    await new Promise(r => setTimeout(r, 1200))
    setLoading(false)
    setOpen(false)
    console.log(label)
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open HfMissingModal</Button>
      <HfMissingModal
        open={open}
        onClose={() => setOpen(false)}
        title="Models No Longer on HuggingFace"
        description={`${MISSING_IDS.length} models were not found in the latest HF sync. Mark them inactive or keep them active.`}
        keepLabel="Keep Active"
        actionLabel="Mark Inactive"
        actionLoadingLabel="Applying…"
        onKeep={() => setOpen(false)}
        onAction={() => simulate('mark-inactive')}
        loading={loading}
      >
        <ul className="max-h-48 overflow-y-auto space-y-1">
          {MISSING_IDS.map(id => (
            <li key={id} className="text-xs font-mono text-content-secondary bg-surface-inset px-3 py-1.5 rounded-lg truncate">
              {id}
            </li>
          ))}
        </ul>
      </HfMissingModal>
    </>
  )
}

export const Default: Story = { render: () => <HfMissingDemo /> }

export const NoChildren: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Simple confirm</Button>
        <HfMissingModal
          open={open}
          onClose={() => setOpen(false)}
          title="Confirm Action"
          description="This item was not found. What would you like to do?"
          keepLabel="Keep"
          actionLabel="Remove"
          onKeep={() => setOpen(false)}
          onAction={() => setOpen(false)}
        />
      </>
    )
  },
}
