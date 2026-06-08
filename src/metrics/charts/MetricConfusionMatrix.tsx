import type { SizeLevel } from '../config/metricSizes'
import { CardWrapper, ResizeGrip, type CardHandleProps } from '../card/MetricCard'

interface MetricConfusionMatrixProps extends CardHandleProps {
  fpRate: number
  fnRate: number
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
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
    <CardWrapper index={index} isDragging={isDragging} attributes={attributes} listeners={listeners}>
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
    </CardWrapper>
  )
}
