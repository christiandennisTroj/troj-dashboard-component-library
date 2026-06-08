import { motion } from 'framer-motion'
import { GripVertical } from 'lucide-react'
import type { DraggableAttributes } from '@dnd-kit/core'
import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'
import { getMetricMeta } from './metricConfig'
import type { SizeLevel } from './metricSizes'
import { ResizeGrip } from './MetricCard'

interface MetricBarGroupProps {
  keys: string[]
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

const BAR_COLORS = [
  { bar: 'bg-status-success', text: 'text-status-success' },
  { bar: 'bg-status-info',    text: 'text-status-info'    },
  { bar: 'bg-status-purple',  text: 'text-status-purple'  },
]

export default function MetricBarGroup({
  keys, values, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging,
}: MetricBarGroupProps) {
  const barH   = sizeLevel === 'lg' ? 'h-16'   : sizeLevel === 'md' ? 'h-9'  : 'h-4'
  const gap    = sizeLevel === 'lg' ? 'gap-6'  : sizeLevel === 'md' ? 'gap-4' : 'gap-2'
  const textSz = sizeLevel === 'lg' ? 'text-base' : sizeLevel === 'md' ? 'text-sm' : 'text-xs'
  const labelW = sizeLevel === 'lg' ? 'w-36'  : sizeLevel === 'md' ? 'w-20' : 'w-14'
  const valW   = sizeLevel === 'lg' ? 'w-24'  : sizeLevel === 'md' ? 'w-16' : 'w-12'

  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: isDragging ? 0.4 : 1 }}
      transition={{ opacity: { duration: 0.2, delay: Math.min(index * 0.03, 0.25) }, layout: { duration: 1.1, ease: [0.25, 0.46, 0.45, 0.94] } }}
      className="relative rounded-xl border border-border bg-surface p-4 flex flex-col h-full gap-3 select-none"
    >
      <div className="flex items-center gap-2">
        <button {...attributes} {...listeners} className="shrink-0 cursor-grab active:cursor-grabbing text-content-muted hover:text-content-secondary transition-colors touch-none" tabIndex={-1} aria-label="Drag to reorder">
          <GripVertical size={14} />
        </button>
        <div className="flex-1" />
      </div>

      <div className={`flex flex-col justify-center flex-1 ${gap}`}>
        {keys.map((key, i) => {
          const val   = Math.max(0, Math.min(1, values[key] ?? 0))
          const color = BAR_COLORS[i % BAR_COLORS.length]
          const meta  = getMetricMeta(key)
          const pct   = Math.round(val * 100)
          return (
            <div key={key} className="flex items-center gap-3">
              <span className={`${textSz} text-content-secondary ${labelW} shrink-0 text-right`}>{meta.displayName}</span>
              <div className={`flex-1 ${barH} bg-surface-inset overflow-hidden`}>
                <motion.div
                  className={['h-full', color.bar].join(' ')}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1], delay: i * 0.07 }}
                />
              </div>
              <span className={`font-mono font-semibold ${textSz} tabular-nums ${valW} shrink-0 ${color.text}`}>
                {(values[key] ?? 0).toFixed(4)}
              </span>
            </div>
          )
        })}
      </div>

      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </motion.div>
  )
}
