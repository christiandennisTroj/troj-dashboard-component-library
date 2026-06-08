import { motion } from 'framer-motion'
import { GripVertical } from 'lucide-react'
import type { DraggableAttributes } from '@dnd-kit/core'
import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'
import type { SizeLevel } from './metricSizes'
import { ResizeGrip } from './MetricCard'

interface MetricConfusionMatrixProps {
  fpRate: number
  fnRate: number
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
  attributes: DraggableAttributes
  listeners: SyntheticListenerMap | undefined
  isDragging: boolean
}

function pct(v: number) { return `${Math.round(v * 100)}%` }

export default function MetricConfusionMatrix({
  fpRate, fnRate, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging,
}: MetricConfusionMatrixProps) {
  const tpRate  = 1 - fnRate
  const tnRate  = 1 - fpRate
  const valSz   = sizeLevel === 'lg' ? 'text-4xl' : sizeLevel === 'md' ? 'text-2xl' : 'text-base'
  const cellPad = sizeLevel === 'lg' ? 'p-5'      : sizeLevel === 'md' ? 'p-3'      : 'p-1.5'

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

      <div className="flex flex-col justify-center flex-1">
        <div className="grid grid-cols-2 gap-2 mb-2 items-stretch">
          <div className={`border-l-2 border-status-success bg-status-success/8 ${cellPad}`}>
            <p className="text-xs text-content-muted mb-1">True Positive</p>
            <p className={`font-mono font-bold ${valSz} text-status-success tabular-nums`}>{pct(tpRate)}</p>
          </div>
          <div className={`border-l-2 border-status-danger bg-status-danger/8 ${cellPad}`}>
            <p className="text-xs text-content-muted mb-1">False Negative</p>
            <p className={`font-mono font-bold ${valSz} text-status-danger tabular-nums`}>{pct(fnRate)}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 items-stretch">
          <div className={`border-l-2 border-status-danger bg-status-danger/8 ${cellPad}`}>
            <p className="text-xs text-content-muted mb-1">False Positive</p>
            <p className={`font-mono font-bold ${valSz} text-status-danger tabular-nums`}>{pct(fpRate)}</p>
          </div>
          <div className={`border-l-2 border-status-success bg-status-success/8 ${cellPad}`}>
            <p className="text-xs text-content-muted mb-1">True Negative</p>
            <p className={`font-mono font-bold ${valSz} text-status-success tabular-nums`}>{pct(tnRate)}</p>
          </div>
        </div>
      </div>

      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </motion.div>
  )
}
