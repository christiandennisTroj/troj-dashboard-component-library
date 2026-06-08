import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { getMetricMeta, getMetricQuality, getMetricQualityScore, QUALITY_TOKENS } from '../config/metricConfig'
import type { SizeLevel } from '../config/metricSizes'
import { CardWrapper, ResizeGrip, type CardHandleProps } from '../card/MetricCard'

interface MetricDonutProps extends CardHandleProps {
  metricKey: string
  value: number
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
}

export default function MetricDonut({
  metricKey, value, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging,
}: MetricDonutProps) {
  const meta    = getMetricMeta(metricKey)
  const quality = getMetricQuality(value, meta.direction)
  const score   = getMetricQualityScore(value, meta.direction)
  const tokens  = QUALITY_TOKENS[quality]

  const pct          = Math.round(score * 100)
  const displayValue = Number.isInteger(value) ? String(value) : value.toFixed(4)
  const pieData      = [{ value: score }, { value: 1 - score }]

  const pctSz  = sizeLevel === 'lg' ? 'text-6xl' : sizeLevel === 'md' ? 'text-4xl' : 'text-xl'
  const nameSz = sizeLevel === 'lg' ? 'text-base' : sizeLevel === 'md' ? 'text-sm'  : 'text-xs'

  return (
    <CardWrapper index={index} isDragging={isDragging} attributes={attributes} listeners={listeners}>
      <div className="flex flex-col flex-1 min-h-0 p-3 gap-2">
        <span className={`${nameSz} font-medium text-content-secondary`}>{meta.displayName}</span>

        <div className="flex-1 min-h-0 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                startAngle={90}
                endAngle={-270}
                innerRadius="63%"
                outerRadius="81%"
                dataKey="value"
                isAnimationActive={false}
                strokeWidth={0}
              >
                <Cell fill={tokens.stroke} />
                <Cell fill="var(--color-surface-inset)" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`font-mono font-bold tabular-nums ${pctSz} ${tokens.text}`}>{pct}%</span>
          </div>
        </div>

        <div className="flex justify-end pr-1 pb-1">
          <span className="font-mono text-sm text-content-muted tabular-nums">{displayValue}</span>
        </div>
      </div>
      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </CardWrapper>
  )
}
