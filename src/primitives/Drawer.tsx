import { useEffect } from 'react'
import { X } from 'lucide-react'

interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  headerExtra?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export default function Drawer({ open, onClose, title, headerExtra, children, className }: DrawerProps) {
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

  return (
    <div className={`fixed inset-0 z-50 transition-all duration-300 ${open ? 'visible' : 'invisible'}`}>
      {/* Backdrop — light dimming, no blur */}
      <div
        className={`absolute inset-0 bg-black/25 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />

      {/* Panel — flush right/top/bottom, rounded left corners only (matches troj-web-platform HeroUI drawer) */}
      <section
        role="dialog"
        aria-modal="true"
        className={`absolute inset-y-0 right-0 w-full max-w-[42rem] flex flex-col rounded-l-[14px] overflow-hidden transition-transform duration-300 ease-in-out shadow-[0px_0px_5px_0px_rgb(0_0_0/0.02),0px_2px_10px_0px_rgb(0_0_0/0.06),0px_0px_1px_0px_rgb(0_0_0/0.3)] ${open ? 'translate-x-0' : 'translate-x-full'} ${className ?? 'bg-surface-elevated'}`}
      >
        {/* Absolute close button — top-right like HeroUI */}
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-2 end-2 p-2 rounded-full text-content-muted hover:text-content hover:bg-surface-inset active:bg-hover transition-colors z-10"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <header className="flex-shrink-0 flex items-center border-b border-border p-4 pr-10">
          <div className={`flex w-full gap-4 ${headerExtra ? 'items-center' : ''}`}>
            <h2 className="whitespace-nowrap text-lg font-semibold text-content">{title}</h2>
            {headerExtra && (
              <div className="flex h-full w-full gap-2 overflow-x-auto items-center">
                {headerExtra}
              </div>
            )}
          </div>
        </header>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-3 py-2 overflow-y-auto px-4 pb-6">
          {children}
        </div>
      </section>
    </div>
  )
}
