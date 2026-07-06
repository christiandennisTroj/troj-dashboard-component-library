import { useRef, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { GripVertical } from 'lucide-react'
import type { DraggableAttributes } from '@dnd-kit/core'
import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'
import { getMetricMeta, getMetricQuality, getMetricQualityScore, QUALITY_TOKENS } from '../config/metricConfig'
import type { SizeLevel } from '../config/metricSizes'
import InfoTip from '../../display/tooltips/InfoTip'

// ── Shared handle props ───────────────────────────────────────────────────────

export interface CardHandleProps {
  attributes?: DraggableAttributes
  listeners?: SyntheticListenerMap | undefined
  isDragging?: boolean
}

// ── Shared card wrapper ───────────────────────────────────────────────────────

export function CardWrapper({
  index, isDragging = false, tooltip, attributes, listeners, onClick, children,
}: CardHandleProps & {
  index: number
  tooltip?: string
  onClick?: () => void
  children: ReactNode
}) {
  const clickable = !!onClick
  return (
    <motion.div
      layout
      animate={{ opacity: isDragging ? 0.4 : 1 }}
      transition={{
        layout: { duration: 1.1, ease: [0.25, 0.46, 0.45, 0.94] },
      }}
      onClick={onClick}
      className={[
        'relative rounded-xl border border-border bg-surface p-5 flex flex-col h-full gap-3 select-none transition-colors focus:outline-none',
        clickable ? 'cursor-pointer hover:bg-surface-raised hover:border-border-strong' : '',
      ].join(' ')}
    >
      {attributes !== undefined && (
        <div className="flex items-center gap-2" title={tooltip}>
          <button
            {...attributes}
            {...(listeners ?? {})}
            onClick={e => e.stopPropagation()}
            className="shrink-0 cursor-grab active:cursor-grabbing text-content-muted hover:text-content-secondary transition-colors touch-none focus:outline-none"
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

// ── Metric card ───────────────────────────────────────────────────────────────

interface MetricCardProps extends CardHandleProps {
  metricKey: string
  value: number | null
  tip?: string
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
}

export default function MetricCard({
  metricKey, value, tip, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging,
}: MetricCardProps) {
  const meta         = getMetricMeta(metricKey)
  // value is null when the metric is undefined for this run (e.g. AUC on a single-class
  // dataset) - show "N/A" with a neutral bar rather than a misleading 0.0.
  const undefinedMetric = value == null
  const quality      = undefinedMetric ? 'warning' : getMetricQuality(value, meta.direction)
  const qualityScore = undefinedMetric ? 0 : getMetricQualityScore(value, meta.direction)
  const tokens       = QUALITY_TOKENS[quality]
  const displayValue = undefinedMetric ? 'N/A' : Number.isInteger(value) ? String(value) : value.toFixed(4)
  const pct          = Math.round(qualityScore * 100)
  const barWidth     = `${Math.max(0, Math.min(100, qualityScore * 100))}%`

  return (
    <CardWrapper index={index} isDragging={isDragging} tooltip={undefinedMetric ? `${meta.description} - not defined for this run` : meta.description} attributes={attributes} listeners={listeners}>
      <div className="flex flex-col gap-3">
        <p className={['font-mono font-bold tabular-nums leading-none text-4xl', undefinedMetric ? 'text-content-muted' : tokens.text].join(' ')}>
          {displayValue}
        </p>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1 bg-surface-inset overflow-hidden">
            {!undefinedMetric && <div className={['h-full transition-all duration-500', tokens.bar].join(' ')} style={{ width: barWidth }} />}
          </div>
          <span className="text-xs text-content-muted tabular-nums w-8 text-right">{undefinedMetric ? '-' : `${pct}%`}</span>
          {tip && <InfoTip text={tip} size={11} />}
        </div>
      </div>
      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </CardWrapper>
  )
}

// ── Resize grip ───────────────────────────────────────────────────────────────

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
      onClick={e => e.stopPropagation()}
      className="absolute bottom-2 right-2 opacity-25 hover:opacity-60 transition-opacity cursor-se-resize p-1 touch-none"
      title={`Size: ${sizeLevel} - drag or click to resize`}
      aria-label="Resize card"
    >
      <GripDots />
    </div>
  )
}
