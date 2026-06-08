import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Cell, LabelList } from 'recharts'
import { getMetricMeta } from '../config/metricConfig'
import type { SizeLevel } from '../config/metricSizes'
import { CardWrapper, ResizeGrip, type CardHandleProps } from '../card/MetricCard'

interface MetricBarGroupProps extends CardHandleProps {
  keys: string[]
  values: Record<string, number>
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
}

const BAR_FILLS = [
  'var(--color-status-purple)',
  'var(--color-status-info)',
  'var(--color-status-pink)',
]

export default function MetricBarGroup({
  keys, values, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging,
}: MetricBarGroupProps) {
  const data = keys.map(key => ({
    name: getMetricMeta(key).displayName,
    value: Math.max(0, Math.min(1, values[key] ?? 0)),
    raw: values[key] ?? 0,
  }))

  const yAxisWidth = sizeLevel === 'lg' ? 80 : sizeLevel === 'md' ? 62 : 48
  const tickSize   = sizeLevel === 'lg' ? 12 : sizeLevel === 'md' ? 10 : 9
  const maxBarSize = sizeLevel === 'lg' ? 56 : sizeLevel === 'md' ? 32 : 16
  const labelSize  = sizeLevel === 'lg' ? 11 : sizeLevel === 'md' ? 10 : 9

  return (
    <CardWrapper index={index} isDragging={isDragging} attributes={attributes} listeners={listeners}>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 56, bottom: 4, left: 0 }}
            maxBarSize={maxBarSize}
            barCategoryGap="25%"
          >
            <XAxis type="number" domain={[0, 1]} hide />
            <YAxis
              type="category"
              dataKey="name"
              width={yAxisWidth}
              tick={{ fill: 'var(--color-content-secondary)', fontSize: tickSize }}
              axisLine={false}
              tickLine={false}
            />
            <Bar
              dataKey="value"
              background={{ fill: 'var(--color-surface-inset)' }}
              isAnimationActive={false}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={BAR_FILLS[i % BAR_FILLS.length]} />
              ))}
              <LabelList
                dataKey="raw"
                content={(props: any) => {
                  const { x = 0, y = 0, width = 0, height = 0, value = 0, index: i = 0 } = props
                  return (
                    <text
                      x={Number(x) + Number(width) + 6}
                      y={Number(y) + Number(height) / 2}
                      dominantBaseline="middle"
                      fill={BAR_FILLS[Number(i) % BAR_FILLS.length]}
                      fontSize={labelSize}
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight={600}
                    >
                      {Number(value).toFixed(4)}
                    </text>
                  )
                }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </CardWrapper>
  )
}
