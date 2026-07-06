import type { ReactNode } from 'react'
import Modal from './Modal'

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
  open,
  onClose,
  title,
  description,
  keepLabel = 'Keep',
  actionLabel,
  actionLoadingLabel,
  onKeep,
  onAction,
  loading,
  children,
}: Props) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="space-y-4">
        <p className="text-sm text-content-secondary">{description}</p>
        {children}
        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={onKeep}
            disabled={loading}
            className="px-4 py-2 text-sm rounded-lg border border-status-success/30 bg-status-success/10 text-status-success hover:bg-status-success/20 disabled:opacity-40 transition-colors"
          >
            {keepLabel}
          </button>
          <button
            onClick={onAction}
            disabled={loading}
            className="px-4 py-2 text-sm rounded-lg border border-status-danger/30 bg-status-danger/10 text-status-danger hover:bg-status-danger/20 disabled:opacity-40 transition-colors"
          >
            {loading && actionLoadingLabel ? actionLoadingLabel : actionLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
