import { ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis } from 'recharts'
import { getMetricQuality, QUALITY_TOKENS } from '../config/metricConfig'
import type { SizeLevel } from '../config/metricSizes'
import { CardWrapper, ResizeGrip, type CardHandleProps } from '../card/MetricCard'

interface MetricROCCurveProps extends CardHandleProps {
  value: number
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
}

function noise(seed: number): number {
  const x = Math.sin(seed) * 43758.5453
  return x - Math.floor(x)
}

export function buildROCData(auc: number): { fpr: number; tpr: number; diagonal: number }[] {
  const c = Math.min(1, Math.max(0, 2 * (auc - 0.5)))
  const pts: { fpr: number; tpr: number; diagonal: number }[] = [{ fpr: 0, tpr: 0, diagonal: 0 }]
  for (let i = 1; i < 20; i++) {
    const t   = i / 20
    const fpr = Math.max(0, Math.min(1, t * t + (noise(auc * 91.3 + i * 17.7) - 0.5) * 0.035))
    const tpr = Math.max(0, Math.min(1, 2 * c * t * (1 - t) + t * t + (noise(auc * 137.9 + i * 23.1) - 0.5) * 0.035))
    pts.push({ fpr, tpr, diagonal: fpr })
  }
  pts.push({ fpr: 1, tpr: 1, diagonal: 1 })
  return pts.sort((a, b) => a.fpr - b.fpr)
}

export default function MetricROCCurve({
  value, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging,
}: MetricROCCurveProps) {
  const tokens = QUALITY_TOKENS[getMetricQuality(value, 'higher')]
  const data   = buildROCData(value)
  const aucSz  = sizeLevel === 'lg' ? 'text-5xl' : sizeLevel === 'md' ? 'text-3xl' : 'text-lg'

  return (
    <CardWrapper index={index} isDragging={isDragging} attributes={attributes} listeners={listeners}>
      <div className="flex flex-col gap-2 flex-1 min-h-0">
        <div className="flex-1 min-h-0 flex">
          <div className="flex items-center justify-center" style={{ width: 16 }}>
            <span
              className="text-content-muted"
              style={{ fontSize: 9, transform: 'rotate(-90deg)', whiteSpace: 'nowrap' }}
            >
              True Positive Rate
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 4, right: 8, bottom: 28, left: 0 }}>
                <XAxis
                  dataKey="fpr"
                  type="number"
                  domain={[0, 1]}
                  ticks={[0, 0.5, 1]}
                  tick={{ fill: 'var(--color-content-muted)', fontSize: 9 }}
                  axisLine={{ stroke: 'var(--color-border)' }}
                  tickLine={false}
                  label={{
                    value: 'False Positive Rate',
                    position: 'insideBottom',
                    offset: -10,
                    style: { fill: 'var(--color-content-muted)', fontSize: 9 },
                  }}
                />
                <YAxis
                  type="number"
                  domain={[0, 1]}
                  ticks={[0, 0.5, 1]}
                  tick={{ fill: 'var(--color-content-muted)', fontSize: 9 }}
                  axisLine={{ stroke: 'var(--color-border)' }}
                  tickLine={false}
                  width={24}
                />
                <Line
                  dataKey="diagonal"
                  dot={false}
                  strokeDasharray="4 3"
                  stroke="var(--color-content-muted)"
                  strokeWidth={0.8}
                  isAnimationActive={false}
                />
                <Area
                  dataKey="tpr"
                  stroke={tokens.stroke}
                  strokeWidth={1.5}
                  fill={tokens.stroke}
                  fillOpacity={0.08}
                  dot={false}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="flex items-baseline gap-2 px-1">
          <span className="text-sm text-content-muted">AUC =</span>
          <span className={`font-mono font-bold tabular-nums ${aucSz} ${tokens.text}`}>
            {value.toFixed(4)}
          </span>
        </div>
      </div>
      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </CardWrapper>
  )
}
