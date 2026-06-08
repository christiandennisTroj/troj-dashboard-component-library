import type { ReactNode } from 'react'
import Modal from './Modal'
import Button from '../buttons/Button'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  description: ReactNode
  keepLabel?: string
  actionLabel: string
  actionLoadingLabel?: string
  onKeep: () => void
  onAction: () => void
  loading?: boolean
  children?: ReactNode
}

export default function HfMissingModal({
  open, onClose, title, description,
  keepLabel = 'Keep', actionLabel, actionLoadingLabel,
  onKeep, onAction, loading, children,
}: Props) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="space-y-4">
        <p className="text-sm text-content-secondary">{description}</p>
        {children}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="success" onClick={onKeep} disabled={loading}>
            {keepLabel}
          </Button>
          <Button variant="danger" onClick={onAction} disabled={loading}>
            {loading && actionLoadingLabel ? actionLoadingLabel : actionLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
