import { motion } from 'framer-motion'
import { GripVertical } from 'lucide-react'
import type { DraggableAttributes } from '@dnd-kit/core'
import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'
import { getMetricMeta, getMetricQuality, getMetricQualityScore } from './metricConfig'
import type { SizeLevel } from './metricSizes'
import { ResizeGrip } from './MetricCard'

interface MetricDonutPairProps {
  keys: [string, string]
  values: Record<string, number>
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
  attributes: DraggableAttributes
  listeners: SyntheticListenerMap | undefined
  isDragging: boolean
}

const qualityStroke = { success: 'var(--color-status-success)', warning: 'var(--color-status-warning)', danger: 'var(--color-status-danger)' }
const qualityText   = { success: 'text-status-success',         warning: 'text-status-warning',         danger: 'text-status-danger'         }
const RADIUS = 36, CIRC = 2 * Math.PI * RADIUS

function DonutGauge({ metricKey, value, sizeLevel }: { metricKey: string; value: number; sizeLevel: SizeLevel }) {
  const meta     = getMetricMeta(metricKey)
  const quality  = getMetricQuality(value, meta.direction)
  const score    = getMetricQualityScore(value, meta.direction)
  const stroke   = qualityStroke[quality]
  const text     = qualityText[quality]
  const dashFill = score * CIRC, dashGap = CIRC - dashFill
  const pct          = Math.round(score * 100)
  const displayValue = Number.isInteger(value) ? String(value) : value.toFixed(4)
  const svgSz  = sizeLevel === 'lg' ? 'w-48 h-48' : sizeLevel === 'md' ? 'w-36 h-36' : 'w-24 h-24'
  const pctSz  = sizeLevel === 'lg' ? 'text-3xl'  : sizeLevel === 'md' ? 'text-2xl'  : 'text-lg'
  const nameSz = sizeLevel === 'lg' ? 'text-sm'   : 'text-xs'

  return (
    <div className="flex flex-col gap-2 py-3 px-1 flex-1 min-h-0 justify-between">
      <span className={`${nameSz} font-medium text-content-secondary`}>{meta.displayName}</span>
      <div className="flex justify-center">
        <div className="relative">
          <svg viewBox="0 0 100 100" className={`${svgSz} -rotate-90`}>
            <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="currentColor" strokeWidth="9" className="text-surface-inset" />
            <circle cx="50" cy="50" r={RADIUS} fill="none" stroke={stroke} strokeWidth="9" strokeDasharray={`${dashFill} ${dashGap}`} strokeLinecap="butt" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`font-mono font-bold tabular-nums ${pctSz} ${text}`}>{pct}%</span>
          </div>
        </div>
      </div>
      <div className="flex justify-end">
        <span className="font-mono text-xs text-content-muted tabular-nums">{displayValue}</span>
      </div>
    </div>
  )
}

export default function MetricDonutPair({
  keys, values, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging,
}: MetricDonutPairProps) {
  const [keyA, keyB] = keys

  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: isDragging ? 0.4 : 1 }}
      transition={{ opacity: { duration: 0.2, delay: Math.min(index * 0.03, 0.25) }, layout: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] } }}
      className="relative rounded-xl border border-border bg-surface p-4 flex flex-col h-full gap-2 select-none"
    >
      <div className="flex items-center gap-2">
        <button {...attributes} {...listeners} className="shrink-0 cursor-grab active:cursor-grabbing text-content-muted hover:text-content-secondary transition-colors touch-none" tabIndex={-1} aria-label="Drag to reorder">
          <GripVertical size={14} />
        </button>
        <div className="flex-1" />
      </div>

      <div className="flex flex-col flex-1 min-h-0">
        <DonutGauge metricKey={keyA} value={values[keyA] ?? 0} sizeLevel={sizeLevel} />
        <div className="border-t border-border mx-1" />
        <DonutGauge metricKey={keyB} value={values[keyB] ?? 0} sizeLevel={sizeLevel} />
      </div>

      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </motion.div>
  )
}
