import { PackagePlus } from 'lucide-react'
import Button from './Button'

interface Props {
  assetType: 'model' | 'dataset'
  onClick: () => void
  disabled?: boolean
}

export default function RegisterAssetButton({ assetType, onClick, disabled }: Props) {
  return (
    <Button variant="success" size="sm" onClick={onClick} disabled={disabled} className="whitespace-nowrap">
      <PackagePlus size={15} />
      Register {assetType === 'model' ? 'Model' : 'Dataset'}
    </Button>
  )
}
