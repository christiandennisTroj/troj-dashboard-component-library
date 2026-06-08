import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, X } from 'lucide-react'
import type { ReactElement } from 'react'

export interface FilterSelectOption {
  label: string
  value: string
}

interface Props {
  icon: ReactElement
  placeholder: string
  value: string | undefined
  onChange: (value: string | undefined) => void
  options: FilterSelectOption[]
  className?: string
}

export default function FilterSelect({ icon, placeholder, value, onChange, options, className = 'w-44' }: Props) {
  const [open, setOpen] = useState(false)
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({})
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Position the portal dropdown under (or above) the trigger
  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const dropdownHeight = Math.min(options.length * 32 + 8, 260)
    const openUpward = spaceBelow < dropdownHeight + 8 && rect.top > dropdownHeight + 8
    setDropdownStyle({
      position: 'fixed',
      top: openUpward ? rect.top - dropdownHeight - 4 : rect.bottom + 4,
      left: rect.left,
      width: Math.max(rect.width, 160),
      maxHeight: openUpward ? rect.top - 8 : spaceBelow - 8,
      zIndex: 9999,
    })
  }, [open, options.length])

  useEffect(() => {
    if (!open) return
    const onMouse = (e: MouseEvent) => {
      if (
        triggerRef.current?.contains(e.target as Node) ||
        dropdownRef.current?.contains(e.target as Node)
      ) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    const onScroll = (e: Event) => {
      if (dropdownRef.current?.contains(e.target as Node)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', onMouse)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('mousedown', onMouse)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open])

  const selected = options.find(o => o.value === value)

  return (
    <div className={`relative shrink-0 ${className}`}>
      {/* Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(v => !v)}
        className="relative w-full inline-flex items-center h-8 min-h-8 px-2 gap-1.5 rounded-md border border-border-strong bg-surface shadow-sm hover:bg-hover transition-colors outline-none text-left"
      >
        <span className="shrink-0 text-content-muted flex items-center">{icon}</span>
        <span className={`flex-1 text-xs truncate pr-4 ${selected ? 'text-content-secondary font-medium' : 'text-content-faint'}`}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          size={14}
          className={`absolute right-2 text-content-faint transition-transform duration-150 ease ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Clear — sits on top of trigger, right of text */}
      {value && (
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => { e.stopPropagation(); onChange(undefined); setOpen(false) }}
          className="absolute right-6 top-1/2 -translate-y-1/2 z-10 p-0.5 text-content-faint hover:text-content-secondary transition-colors rounded-full"
        >
          <X size={11} />
        </button>
      )}

      {/* Dropdown — portalled to body so no overflow:hidden ancestor can clip it */}
      {open && createPortal(
        <div
          ref={dropdownRef}
          style={dropdownStyle}
          className="rounded-lg border border-border bg-surface shadow-lg overflow-y-auto py-1"
        >
          {options.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => { onChange(opt.value === value ? undefined : opt.value); setOpen(false) }}
              className={[
                'w-full text-left px-3 py-1.5 text-xs transition-colors',
                opt.value === value
                  ? 'bg-brand-500/10 text-accent font-medium'
                  : 'text-content-secondary hover:bg-surface-inset',
              ].join(' ')}
            >
              {opt.label}
            </button>
          ))}
        </div>,
        document.body,
      )}
    </div>
  )
}
