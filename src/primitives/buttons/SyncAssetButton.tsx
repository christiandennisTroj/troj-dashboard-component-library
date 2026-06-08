import { RefreshCw } from 'lucide-react'
import Button from './Button'

interface Props {
  assetType: 'model' | 'dataset'
  onClick: () => void
  loading?: boolean
  disabled?: boolean
}

export default function SyncAssetButton({ assetType, onClick, loading = false, disabled }: Props) {
  const label = assetType === 'model' ? 'Models' : 'Datasets'
  return (
    <Button variant="info" size="sm" onClick={onClick} disabled={loading || disabled} className="whitespace-nowrap">
      <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
      {loading ? 'Syncing…' : `Sync ${label}`}
    </Button>
  )
}
