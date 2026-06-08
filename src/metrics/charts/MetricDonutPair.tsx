import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { getMetricMeta, getMetricQuality, getMetricQualityScore, QUALITY_TOKENS } from '../config/metricConfig'
import type { SizeLevel } from '../config/metricSizes'
import { CardWrapper, ResizeGrip, type CardHandleProps } from '../card/MetricCard'

interface MetricDonutPairProps extends CardHandleProps {
  keys: [string, string]
  values: Record<string, number>
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
}

function DonutGauge({ metricKey, value, sizeLevel }: { metricKey: string; value: number; sizeLevel: SizeLevel }) {
  const meta     = getMetricMeta(metricKey)
  const quality  = getMetricQuality(value, meta.direction)
  const score    = getMetricQualityScore(value, meta.direction)
  const tokens   = QUALITY_TOKENS[quality]
  const pct      = Math.round(score * 100)
  const displayValue = Number.isInteger(value) ? String(value) : value.toFixed(4)
  const pieData  = [{ value: score }, { value: 1 - score }]
  const svgSz    = sizeLevel === 'lg' ? 'w-48 h-48' : sizeLevel === 'md' ? 'w-36 h-36' : 'w-24 h-24'
  const pctSz    = sizeLevel === 'lg' ? 'text-3xl'  : sizeLevel === 'md' ? 'text-2xl'  : 'text-lg'
  const nameSz   = sizeLevel === 'lg' ? 'text-sm'   : 'text-xs'

  return (
    <div className="flex flex-col gap-2 py-3 px-1 flex-1 min-h-0 justify-between">
      <span className={`${nameSz} font-medium text-content-secondary`}>{meta.displayName}</span>
      <div className="flex justify-center">
        <div className={`relative ${svgSz}`}>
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
    <CardWrapper index={index} isDragging={isDragging} attributes={attributes} listeners={listeners}>
      <div className="flex flex-col flex-1 min-h-0">
        <DonutGauge metricKey={keyA} value={values[keyA] ?? 0} sizeLevel={sizeLevel} />
        <div className="border-t border-border mx-1" />
        <DonutGauge metricKey={keyB} value={values[keyB] ?? 0} sizeLevel={sizeLevel} />
      </div>
      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </CardWrapper>
  )
}
