import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Trash2, AlertTriangle } from 'lucide-react'
import Button from '../buttons/Button'

interface Props {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  loading?: boolean
  danger?: boolean
}

export default function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loading,
  danger = false,
}: Props) {
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape' && !loading) onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose, loading])

  if (!open) return null

  const Icon = danger ? Trash2 : AlertTriangle

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div
        className="absolute inset-0 backdrop-blur-sm"
        style={{ background: 'var(--color-overlay)' }}
        onClick={() => !loading && onClose()}
      />
      <div className="relative z-10 w-full max-w-sm bg-surface rounded-2xl border border-border shadow-2xl p-6 flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <div className={`w-11 h-11 rounded-full shrink-0 flex items-center justify-center ${danger ? 'bg-status-danger/10' : 'bg-status-warning/10'}`}>
            <Icon size={20} className={danger ? 'text-status-danger' : 'text-status-warning'} />
          </div>
          <div className="space-y-1.5 pt-0.5">
            <h2 className="text-base font-semibold text-content">{title}</h2>
            <p className="text-sm text-content-secondary">{description}</p>
          </div>
        </div>

        <div className="flex gap-2 w-full">
          <Button variant="secondary" onClick={onClose} disabled={loading} className="flex-1">
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={loading} className="flex-1">
            {loading ? 'Deleting…' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  )
}
