import type { ReactNode } from 'react'

interface ChartTooltipProps {
  children: ReactNode
  header?: string
  minWidth?: number
}

export default function ChartTooltip({ children, header, minWidth }: ChartTooltipProps) {
  return (
    <div
      className="bg-surface border border-border rounded shadow-lg px-2.5 py-2 text-[11px] space-y-1"
      style={minWidth ? { minWidth } : undefined}
    >
      {header && <p className="text-content-muted font-mono pb-0.5">{header}</p>}
      {children}
    </div>
  )
}

interface ChartTooltipRowProps {
  color: string
  label: string
  value: string
  note?: string
}

export function ChartTooltipRow({ color, label, value, note }: ChartTooltipRowProps) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
      <span className="text-content-secondary font-mono truncate flex-1">{label}</span>
      <span className="text-content tabular-nums font-semibold shrink-0">{value}</span>
      {note && <span className="text-content-muted tabular-nums shrink-0 pl-1">{note}</span>}
    </div>
  )
}
