import type { Meta, StoryObj } from '@storybook/react'
import SyncAssetButton from './SyncAssetButton'

const meta: Meta<typeof SyncAssetButton> = {
  title: 'Primitives/Buttons/SyncAssetButton',
  component: SyncAssetButton,
  argTypes: {
    assetType: { control: 'select', options: ['model', 'dataset'] },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
}

export default meta
type Story = StoryObj<typeof SyncAssetButton>

export const Models:   Story = { args: { assetType: 'model',   onClick: () => {} } }
export const Datasets: Story = { args: { assetType: 'dataset', onClick: () => {} } }
export const Loading:  Story = { args: { assetType: 'model',   onClick: () => {}, loading: true } }

export const Both: Story = {
  render: () => (
    <div className="flex gap-2">
      <SyncAssetButton assetType="model"   onClick={() => {}} />
      <SyncAssetButton assetType="dataset" onClick={() => {}} />
    </div>
  ),
}
