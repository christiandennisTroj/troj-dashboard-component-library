import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Check, X } from 'lucide-react'
import type { CSSProperties, ReactElement } from 'react'
import UserAvatar from '../../display/avatars/UserAvatar'

export interface FilterSelectOption {
  label: string
  value: string
  avatar?: { url: string | null; name: string }
}

export interface FilterValue {
  includes: string[]
  excludes: string[]
}

export const EMPTY_FILTER: FilterValue = { includes: [], excludes: [] }

export function isFilterActive(f: FilterValue): boolean {
  return f.includes.length > 0 || f.excludes.length > 0
}

/** Returns false if value is excluded or if includes are set and value is not among them. */
export function matchesFilter(value: string | null | undefined, filter: FilterValue): boolean {
  if (!isFilterActive(filter)) return true
  const v = value ?? ''
  if (filter.excludes.includes(v)) return false
  if (filter.includes.length > 0 && !filter.includes.includes(v)) return false
  return true
}

interface Props {
  icon: ReactElement
  placeholder: string
  value: FilterValue
  onChange: (value: FilterValue) => void
  options: FilterSelectOption[]
  className?: string
  disabled?: boolean
}

export default function FilterSelect({ icon, placeholder, value, onChange, options, className = 'w-44', disabled = false }: Props) {
  const [open, setOpen] = useState(false)
  const [dropdownStyle, setDropdownStyle] = useState<CSSProperties>({})
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Position the portal dropdown under (or above) the trigger. This is the library's
  // inlined equivalent of the dashboard's usePortalDropdown(height, minWidth, closeOnScroll)
  // hook — kept local so the library has no dependency on dashboard-only hooks.
  // The dropdown intentionally does NOT close on scroll (closeOnScroll=false upstream)
  // so it stays open while the user is toggling include/exclude selections.
  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const clampedHeight = Math.min(options.length * 36 + 8, 300)
    const openUpward = spaceBelow < clampedHeight + 8 && rect.top > clampedHeight + 8
    setDropdownStyle({
      position: 'fixed',
      top: openUpward ? rect.top - clampedHeight - 4 : rect.bottom + 4,
      left: rect.left,
      width: Math.max(rect.width, 160),
      maxHeight: Math.min(clampedHeight, openUpward ? rect.top - 8 : spaceBelow - 8),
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
    document.addEventListener('mousedown', onMouse)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onMouse)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const active = isFilterActive(value)

  function toggleInclude(opt: string) {
    const already = value.includes.includes(opt)
    onChange({
      includes: already ? value.includes.filter(v => v !== opt) : [...value.includes, opt],
      excludes: value.excludes.filter(v => v !== opt),
    })
  }

  function toggleExclude(opt: string) {
    const already = value.excludes.includes(opt)
    onChange({
      includes: value.includes.filter(v => v !== opt),
      excludes: already ? value.excludes.filter(v => v !== opt) : [...value.excludes, opt],
    })
  }

  function clearAll(e: React.MouseEvent) {
    e.stopPropagation()
    onChange(EMPTY_FILTER)
    setOpen(false)
  }

  return (
    <div className={`relative shrink-0 ${className}`}>

      {/* Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => !disabled && setOpen(v => !v)}
        disabled={disabled}
        className={`relative w-full inline-flex items-center h-8 min-h-8 px-2 gap-1.5 rounded-md border border-border-strong bg-surface shadow-sm transition-colors outline-none text-left ${disabled ? 'opacity-40 cursor-not-allowed' : 'hover:bg-surface-inset'}`}
      >
        <span className="shrink-0 text-content-muted flex items-center">{icon}</span>
        {active ? (
          <span className="flex-1 flex items-center gap-2 pr-4">
            {value.includes.length > 0 && (
              <span className="inline-flex items-center gap-0.5 leading-none text-status-success/70">
                <Check size={10} strokeWidth={2.5} className="shrink-0" />
                <span className="text-xs font-medium">{value.includes.length}</span>
              </span>
            )}
            {value.excludes.length > 0 && (
              <span className="inline-flex items-center gap-0.5 leading-none text-status-danger/70">
                <X size={10} strokeWidth={2.5} className="shrink-0" />
                <span className="text-xs font-medium">{value.excludes.length}</span>
              </span>
            )}
          </span>
        ) : (
          <span className="flex-1 text-xs truncate pr-4 text-content-muted">
            {placeholder}
          </span>
        )}
        <ChevronDown
          size={14}
          className={`absolute right-2 text-content-muted transition-transform duration-150 ease ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Clear all */}
      {active && (
        <button
          type="button"
          tabIndex={-1}
          onClick={clearAll}
          className="absolute right-6 top-1/2 -translate-y-1/2 z-10 p-0.5 text-content-muted hover:text-content-secondary transition-colors rounded-full"
        >
          <X size={11} />
        </button>
      )}

      {/* Dropdown — stays open during multi-select; closes on outside click */}
      {open && createPortal(
        <div
          ref={dropdownRef}
          style={dropdownStyle}
          className="scrollbar-thin rounded-lg border border-border bg-surface shadow-lg overflow-y-auto py-1"
        >
          {/* Select all / Clear row */}
          <div className="flex items-center gap-px px-2 pt-0.5 pb-1.5 border-b border-border mb-1">
            <button
              type="button"
              onClick={() => onChange({ includes: options.map(o => o.value), excludes: [] })}
              className="flex-1 text-[10px] text-content-muted hover:text-status-success hover:bg-status-success/10 transition-colors text-center py-0.5 rounded"
            >
              Select All
            </button>
            <span className="w-px h-3 bg-border shrink-0" />
            <button
              type="button"
              onClick={() => onChange(EMPTY_FILTER)}
              className="flex-1 text-[10px] text-content-muted hover:text-content-secondary hover:bg-surface-inset transition-colors text-center py-0.5 rounded"
            >
              Clear
            </button>
          </div>
          {options.map(opt => {
            const included = value.includes.includes(opt.value)
            const excluded = value.excludes.includes(opt.value)
            return (
              <div
                key={opt.value}
                className="flex items-center px-3 py-1.5 gap-2"
              >
                {opt.avatar && (
                  <UserAvatar name={opt.avatar.name} avatarUrl={opt.avatar.url} size="sm" className="!w-5 !h-5 !text-[9px] shrink-0" />
                )}
                <span className={`flex-1 text-xs select-none ${
                  included ? 'text-status-success font-medium'
                  : excluded ? 'text-status-danger font-medium'
                  : 'text-content-secondary'
                }`}>
                  {opt.label}
                </span>

                {/* Include */}
                <button
                  type="button"
                  title="Include"
                  onClick={() => toggleInclude(opt.value)}
                  className={[
                    'flex items-center justify-center w-5 h-5 rounded transition-colors border',
                    included
                      ? 'bg-status-success/20 text-status-success border-status-success/30'
                      : 'text-content-muted hover:text-status-success hover:bg-status-success/10 border-border',
                  ].join(' ')}
                >
                  <Check size={11} />
                </button>

                {/* Exclude */}
                <button
                  type="button"
                  title="Exclude"
                  onClick={() => toggleExclude(opt.value)}
                  className={[
                    'flex items-center justify-center w-5 h-5 rounded transition-colors border',
                    excluded
                      ? 'bg-status-danger/20 text-status-danger border-status-danger/30'
                      : 'text-content-muted hover:text-status-danger hover:bg-status-danger/10 border-border',
                  ].join(' ')}
                >
                  <X size={11} />
                </button>
              </div>
            )
          })}
        </div>,
        document.body,
      )}
    </div>
  )
}
