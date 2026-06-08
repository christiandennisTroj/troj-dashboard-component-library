import { useRef, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { GripVertical } from 'lucide-react'
import type { DraggableAttributes } from '@dnd-kit/core'
import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'
import { getMetricMeta, getMetricQuality, getMetricQualityScore, QUALITY_TOKENS } from '../config/metricConfig'
import type { SizeLevel } from '../config/metricSizes'

export interface CardHandleProps {
  attributes?: DraggableAttributes
  listeners?: SyntheticListenerMap | undefined
  isDragging?: boolean
}

export function CardWrapper({
  index, isDragging = false, tooltip, attributes, listeners, children,
}: CardHandleProps & {
  index: number
  tooltip?: string
  children: ReactNode
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: isDragging ? 0.4 : 1 }}
      transition={{
        opacity: { duration: 0.2, delay: Math.min(index * 0.03, 0.25) },
        layout:  { duration: 1.1, ease: [0.25, 0.46, 0.45, 0.94] },
      }}
      className="relative rounded-xl border border-border bg-surface p-5 flex flex-col h-full gap-3 select-none"
    >
      {attributes !== undefined && (
        <div className="flex items-center gap-2" title={tooltip}>
          <button
            {...attributes}
            {...(listeners ?? {})}
            className="shrink-0 cursor-grab active:cursor-grabbing text-content-muted hover:text-content-secondary transition-colors touch-none"
            tabIndex={-1}
            aria-label="Drag to reorder"
          >
            <GripVertical size={14} />
          </button>
          <div className="flex-1" />
        </div>
      )}
      {children}
    </motion.div>
  )
}

interface MetricCardProps extends CardHandleProps {
  metricKey: string
  value: number
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
}

export default function MetricCard({
  metricKey, value, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging,
}: MetricCardProps) {
  const meta         = getMetricMeta(metricKey)
  const quality      = getMetricQuality(value, meta.direction)
  const qualityScore = getMetricQualityScore(value, meta.direction)
  const tokens       = QUALITY_TOKENS[quality]
  const displayValue = Number.isInteger(value) ? String(value) : value.toFixed(4)
  const pct          = Math.round(qualityScore * 100)
  const barWidth     = `${Math.max(0, Math.min(100, qualityScore * 100))}%`

  return (
    <CardWrapper index={index} isDragging={isDragging} tooltip={meta.description} attributes={attributes} listeners={listeners}>
      <div className="flex flex-col gap-3">
        <p className={['font-mono font-bold tabular-nums leading-none text-4xl', tokens.text].join(' ')}>
          {displayValue}
        </p>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1 bg-surface-inset overflow-hidden">
            <div className={['h-full transition-all duration-500', tokens.bar].join(' ')} style={{ width: barWidth }} />
          </div>
          <span className="text-xs text-content-muted tabular-nums w-8 text-right">{pct}%</span>
        </div>
      </div>
      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </CardWrapper>
  )
}

function GripDots() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" className="text-content-secondary">
      <circle cx="3"  cy="11" r="1.4" />
      <circle cx="7"  cy="11" r="1.4" />
      <circle cx="11" cy="11" r="1.4" />
      <circle cx="7"  cy="7"  r="1.4" />
      <circle cx="11" cy="7"  r="1.4" />
      <circle cx="11" cy="3"  r="1.4" />
    </svg>
  )
}

const DRAG_STEP = 80

export function ResizeGrip({
  onCycleSize, onResizeDrag, sizeLevel,
}: {
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
  sizeLevel: string
}) {
  const lastPos = useRef<{ x: number; y: number } | null>(null)
  const dragged = useRef(false)

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.stopPropagation()
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    lastPos.current = { x: e.clientX, y: e.clientY }
    dragged.current = false
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!lastPos.current) return
    const dx = e.clientX - lastPos.current.x
    const dy = e.clientY - lastPos.current.y
    if (Math.abs(dx) + Math.abs(dy) > DRAG_STEP) {
      dragged.current = true
      onResizeDrag(dx + dy > 0 ? 'grow' : 'shrink')
      lastPos.current = { x: e.clientX, y: e.clientY }
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.releasePointerCapture(e.pointerId)
    if (!dragged.current) onCycleSize()
    lastPos.current = null
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="absolute bottom-2 right-2 opacity-25 hover:opacity-60 transition-opacity cursor-se-resize p-1 touch-none"
      title={`Size: ${sizeLevel} â€” drag or click to resize`}
      aria-label="Resize card"
    >
      <GripDots />
    </div>
  )
}
