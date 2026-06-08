import type { Meta, StoryObj } from '@storybook/react'
import RegisterAssetButton from './RegisterAssetButton'

const meta: Meta<typeof RegisterAssetButton> = {
  title: 'Primitives/Buttons/RegisterAssetButton',
  component: RegisterAssetButton,
  argTypes: {
    assetType: { control: 'select', options: ['model', 'dataset'] },
    disabled: { control: 'boolean' },
  },
}

export default meta
type Story = StoryObj<typeof RegisterAssetButton>

export const Model:   Story = { args: { assetType: 'model',   onClick: () => {} } }
export const Dataset: Story = { args: { assetType: 'dataset', onClick: () => {} } }
export const Disabled: Story = { args: { assetType: 'model', onClick: () => {}, disabled: true } }

export const Both: Story = {
  render: () => (
    <div className="flex gap-2">
      <RegisterAssetButton assetType="model"   onClick={() => {}} />
      <RegisterAssetButton assetType="dataset" onClick={() => {}} />
    </div>
  ),
}
