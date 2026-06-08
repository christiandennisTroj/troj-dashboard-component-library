import { motion } from 'framer-motion'
import { GripVertical } from 'lucide-react'
import type { DraggableAttributes } from '@dnd-kit/core'
import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'
import { getMetricQuality } from './metricConfig'
import type { SizeLevel } from './metricSizes'
import { ResizeGrip } from './MetricCard'

interface MetricROCCurveProps {
  value: number
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
  attributes: DraggableAttributes
  listeners: SyntheticListenerMap | undefined
  isDragging: boolean
}

const qualityTokens = {
  success: { text: 'text-status-success', stroke: 'var(--color-status-success)', fill: 'var(--color-status-success)' },
  warning: { text: 'text-status-warning', stroke: 'var(--color-status-warning)', fill: 'var(--color-status-warning)' },
  danger:  { text: 'text-status-danger',  stroke: 'var(--color-status-danger)',  fill: 'var(--color-status-danger)'  },
}

const PL = 32, PT = 8, PW = 152, PH = 130

function toSvg(fpr: number, tpr: number): [number, number] {
  return [PL + fpr * PW, PT + (1 - tpr) * PH]
}
function noise(seed: number): number {
  const x = Math.sin(seed) * 43758.5453; return x - Math.floor(x)
}
function buildROCPolyline(auc: number): string {
  const c = Math.min(1, Math.max(0, 2 * (auc - 0.5)))
  const smooth: Array<[number, number]> = [[0, 0]]
  for (let i = 1; i < 20; i++) {
    const t = i / 20, fpr = t * t, tpr = 2 * c * t * (1 - t) + t * t
    smooth.push([Math.max(0.001, Math.min(0.999, fpr + (noise(auc * 91.3 + i * 17.7) - 0.5) * 0.035)), Math.max(0.001, Math.min(0.999, tpr + (noise(auc * 137.9 + i * 23.1) - 0.5) * 0.035))])
  }
  smooth.push([1, 1]); smooth.sort((a, b) => a[0] - b[0])
  const pts: Array<[number, number]> = [toSvg(0, 0)]
  for (let i = 1; i < smooth.length; i++) {
    const [pf] = smooth[i - 1]; const [cf, ct] = smooth[i]
    pts.push(toSvg(pf, ct)); pts.push(toSvg(cf, ct))
  }
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
}
function buildROCShadedPath(auc: number): string {
  const c = Math.min(1, Math.max(0, 2 * (auc - 0.5)))
  const smooth: Array<[number, number]> = [[0, 0]]
  for (let i = 1; i < 20; i++) {
    const t = i / 20
    smooth.push([Math.max(0, Math.min(1, t * t)), Math.max(0, Math.min(1, 2 * c * t * (1 - t) + t * t))])
  }
  smooth.push([1, 1]); smooth.sort((a, b) => a[0] - b[0])
  const pts: Array<[number, number]> = [toSvg(0, 0)]
  for (let i = 1; i < smooth.length; i++) {
    const [pf] = smooth[i - 1]; const [cf, ct] = smooth[i]
    pts.push(toSvg(pf, ct)); pts.push(toSvg(cf, ct))
  }
  const [ex, ey] = toSvg(1, 0)
  return `M ${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L ')} L ${ex.toFixed(1)},${ey.toFixed(1)} Z`
}

export default function MetricROCCurve({
  value, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging,
}: MetricROCCurveProps) {
  const quality    = getMetricQuality(value, 'higher')
  const tokens     = qualityTokens[quality]
  const polyline   = buildROCPolyline(value)
  const shadedPath = buildROCShadedPath(value)
  const aucSz      = sizeLevel === 'lg' ? 'text-5xl' : sizeLevel === 'md' ? 'text-3xl' : 'text-lg'
  const [ox, oy]   = toSvg(0, 0), [ex, ey] = toSvg(1, 1), [fx, fy] = toSvg(1, 0)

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

      <div className="flex flex-col gap-3 flex-1 min-h-0">
        <svg viewBox="0 0 200 170" className="w-full flex-1 min-h-0">
          <line x1={ox} y1={oy} x2={ex} y2={ey} stroke="currentColor" strokeWidth="0.8" className="text-border" />
          <line x1={ox} y1={oy} x2={fx} y2={fy} stroke="currentColor" strokeWidth="0.8" className="text-border" />
          <line x1={ox} y1={oy} x2={fx} y2={ey} stroke="currentColor" strokeWidth="0.8" strokeDasharray="4 3" className="text-content-muted" />
          <path d={shadedPath} fill={tokens.fill} fillOpacity="0.08" />
          <polyline points={polyline} fill="none" stroke={tokens.stroke} strokeWidth="1.2" strokeLinejoin="miter" />
          <text x={ox-2} y={oy+8} textAnchor="end" fontSize="7" fill="currentColor" className="text-content-muted">0</text>
          <text x={fx+2} y={fy+8} textAnchor="start" fontSize="7" fill="currentColor" className="text-content-muted">1</text>
          <text x={ex-2} y={ey-3} textAnchor="end" fontSize="7" fill="currentColor" className="text-content-muted">1</text>
          <text x={PL+PW/2} y={PT+PH+20} textAnchor="middle" fontSize="8" fill="currentColor" className="text-content-muted">False Positive Rate</text>
          <text x={10} y={PT+PH/2} textAnchor="middle" fontSize="8" fill="currentColor" className="text-content-muted" transform={`rotate(-90 10 ${PT+PH/2})`}>True Positive Rate</text>
        </svg>
        <div className="flex items-baseline gap-2 px-1">
          <span className="text-sm text-content-muted">AUC =</span>
          <span className={`font-mono font-bold tabular-nums ${aucSz} ${tokens.text}`}>{value.toFixed(4)}</span>
        </div>
      </div>

      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </motion.div>
  )
}
