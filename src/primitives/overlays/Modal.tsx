import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  align?: 'center' | 'top'
  size?: 'md' | 'lg' | 'xl' | '2xl'
  headerActions?: React.ReactNode
}

export default function Modal({ open, onClose, title, children, align = 'center', size = 'md', headerActions }: ModalProps) {
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  if (!open) return null

  return createPortal(
    <div className={`fixed inset-0 z-50 flex justify-center px-4 ${align === 'top' ? 'items-start pt-16' : 'items-center'}`}>
      <div className="absolute inset-0 backdrop-blur-sm" style={{ background: 'var(--color-overlay)' }} onClick={onClose} />
      <div className={`relative z-10 w-full ${size === '2xl' ? 'max-w-6xl' : size === 'xl' ? 'max-w-4xl' : size === 'lg' ? 'max-w-2xl' : 'max-w-lg'} bg-surface rounded-xl border border-border shadow-2xl max-h-[90vh] flex flex-col`}>
        <div className="flex items-center gap-3 px-6 py-4 border-b border-border shrink-0">
          <h2 className="text-2xl font-bold text-content flex-1">{title}</h2>
          {headerActions}
          <button
            onClick={onClose}
            className="text-content-muted hover:text-content transition-colors rounded-md p-0.5 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>,
    document.body
  )
}
