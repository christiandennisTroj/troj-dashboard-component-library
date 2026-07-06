import type { ReactNode } from 'react'
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'
import EmptyState from '../feedback/empty/EmptyState'

export type SortDir = 'asc' | 'desc'

export interface GridColumn {
  label: string
  /** Provide to make this column sortable. Passed back to onSort. */
  sortKey?: string
  align?: 'left' | 'center' | 'right'
}

interface GridTableProps {
  cols: string
  columns: GridColumn[]
  loading?: boolean
  empty?: boolean
  emptyLabel?: string
  /** Tailwind sticky class for the header, e.g. "top-0" or "top-14". Defaults to "top-0". */
  stickyTop?: string
  sortCol?: string
  sortDir?: 'asc' | 'desc'
  onSort?: (key: string) => void
  skeletonRows?: number
  /** When provided, called instead of the default label rendering for each column header cell. */
  renderHeader?: (col: GridColumn, index: number) => ReactNode
  children: ReactNode
}

interface GridRowProps {
  cols: string
  index: number
  onClick?: () => void
  /** Vertical alignment of cells. Defaults to "center". */
  align?: 'start' | 'center'
  /** Marks row as pending deletion - renders a red tint background. */
  deleted?: boolean
  /** Show brand hover tint even without an onClick handler. */
  hover?: boolean
  children: ReactNode
}

function SortIcon({ active, dir }: { active: boolean; dir?: 'asc' | 'desc' }) {
  if (!active) return <ArrowUpDown size={11} className="opacity-40 shrink-0" />
  return dir === 'asc'
    ? <ArrowUp size={11} className="shrink-0" />
    : <ArrowDown size={11} className="shrink-0" />
}

export function GridRow({ cols, index, onClick, align = 'center', deleted, hover, children }: GridRowProps) {
  const zebra = index % 2 !== 0
  return (
    <div
      onClick={onClick}
      className={[
        'group grid gap-4 px-6 py-3 2xl:py-4 transition-all duration-200',
        (onClick || hover) ? 'hover:bg-surface-brand-hover hover:shadow-sm' : '',
        onClick ? 'cursor-pointer' : '',
        align === 'start' ? 'items-start' : 'items-center',
        deleted ? 'bg-status-danger/10 opacity-60' : (zebra ? 'bg-surface-zebra' : 'bg-surface'),
      ].join(' ')}
      style={{ gridTemplateColumns: cols }}
    >
      {children}
    </div>
  )
}

export default function GridTable({
  cols,
  columns,
  loading,
  empty,
  emptyLabel = 'No results.',
  stickyTop = 'top-0',
  sortCol,
  sortDir,
  onSort,
  skeletonRows,
  renderHeader,
  children,
}: GridTableProps) {
  if (empty) return <EmptyState label={emptyLabel} />

  const header = (
    <div
      className={`sticky ${stickyTop} z-10 grid gap-4 border-b border-border/60 bg-surface-sticky px-6 py-3 shadow-sm backdrop-blur-sm rounded-t-xl`}
      style={{ gridTemplateColumns: cols }}
    >
      {columns.map((col, idx) => {
        const key = col.sortKey ?? col.label
        const flexAlign = col.align === 'center' ? 'justify-center' : col.align === 'right' ? 'justify-end' : ''
        const textAlign = col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : ''
        const baseText = 'text-xs font-bold uppercase tracking-wider text-content-secondary'

        if (renderHeader) {
          return <div key={key} className="min-w-0">{renderHeader(col, idx)}</div>
        }

        if (col.sortKey && onSort) {
          return (
            <button
              key={key}
              onClick={() => onSort(col.sortKey!)}
              className={`min-w-0 overflow-hidden flex items-center gap-1 ${baseText} transition-colors hover:text-accent ${flexAlign}`}
            >
              <span className="truncate">{col.label}</span>
              <SortIcon active={sortCol === col.sortKey} dir={sortDir} />
            </button>
          )
        }

        return (
          <span key={key} className={`truncate ${baseText} ${textAlign}`}>
            {col.label}
          </span>
        )
      })}
    </div>
  )

  // Loading skeleton reuses the real header + `cols` grid template so the placeholder
  // columns line up exactly with the loaded table - no width jump when data arrives.
  if (loading) {
    return (
      <div className="min-w-min rounded-xl border border-border">
        {header}
        <div className="divide-y divide-border/30 overflow-hidden rounded-b-xl animate-pulse">
          {Array.from({ length: skeletonRows ?? 8 }).map((_, i) => (
            <div
              key={i}
              className={`grid gap-4 px-6 py-3.5 ${i % 2 !== 0 ? 'bg-surface-zebra' : 'bg-surface'}`}
              style={{ gridTemplateColumns: cols }}
            >
              {columns.map((col, j) => (
                <div
                  key={j}
                  className={`h-4 rounded bg-surface-inset ${col.align === 'right' ? 'justify-self-end' : col.align === 'center' ? 'justify-self-center' : ''}`}
                  style={{ width: j === 0 ? '60%' : '80%' }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="min-w-min rounded-xl border border-border">
      {header}
      <div className="divide-y divide-border/30 overflow-hidden rounded-b-xl">
        {children}
      </div>
    </div>
  )
}
