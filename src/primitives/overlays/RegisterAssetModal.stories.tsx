import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import RegisterAssetModal, { type RegisterAssetFormData } from './RegisterAssetModal'
import Button from '../buttons/Button'

const meta: Meta<typeof RegisterAssetModal> = {
  title: 'Primitives/Overlays/RegisterAssetModal',
  component: RegisterAssetModal,
  argTypes: {
    assetType: { control: 'select', options: ['model', 'dataset'] },
  },
}

export default meta
type Story = StoryObj<typeof RegisterAssetModal>

function ModalDemo({ assetType = 'model' as 'model' | 'dataset' }) {
  const [open, setOpen]       = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (data: RegisterAssetFormData) => {
    setLoading(true)
    console.log('submit', data)
    await new Promise(r => setTimeout(r, 1500))
    setLoading(false)
    setOpen(false)
  }

  return (
    <>
      <Button variant="success" size="sm" onClick={() => setOpen(true)}>
        Register {assetType === 'model' ? 'Model' : 'Dataset'}
      </Button>
      <RegisterAssetModal
        assetType={assetType}
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        loading={loading}
      />
    </>
  )
}

export const Model:   Story = { render: () => <ModalDemo assetType="model" /> }
export const Dataset: Story = { render: () => <ModalDemo assetType="dataset" /> }
