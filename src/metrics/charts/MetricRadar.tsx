import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts'
import { CardWrapper, ResizeGrip, type CardHandleProps } from '../card/MetricCard'
import type { SizeLevel } from '../config/metricSizes'
import { SERIES_COLORS } from '../config/metricConfig'
import ChartTooltip, { ChartTooltipRow } from './ChartTooltip'

// ── Local comparison-series shape (kept in sync with the dashboard's shared type,
// but declared locally so this library stays free of app-only type imports) ────
export interface ComparisonSeries {
  id: string
  name: string
  metrics: Record<string, number | number[] | null>
  cmQuality?: 'exact' | 'estimated' | 'unavailable'
}

const AXES = [
  { key: 'accuracy',  label: 'Accuracy'  },
  { key: 'precision', label: 'Precision' },
  { key: 'recall',    label: 'Recall'    },
  { key: 'f1',        label: 'F1'        },
  { key: 'mcc',       label: 'MCC'       },
]

interface MetricRadarProps extends CardHandleProps {
  entries: ComparisonSeries[]
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
  onModelClick?: (modelId: string) => void
}

export default function MetricRadar({
  entries, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging, onModelClick,
}: MetricRadarProps) {
  const axes = useMemo(
    () => AXES.filter(a => entries.some(s => typeof s.metrics[a.key] === 'number')),
    [entries],
  )

  const chartData = useMemo(() => axes.map(axis => {
    const row: Record<string, string | number> = { metric: axis.label }
    for (const s of entries) {
      const v = s.metrics[axis.key]
      row[s.id] = typeof v === 'number' ? Math.max(0, Math.min(1, v)) : 0
    }
    return row
  }), [axes, entries])

  const tickFontSize = sizeLevel === 'sm' ? 9 : 11

  const [activeData, setActiveData] = useState<{ label: string; payload: any[] } | null>(null)
  const [mousePos, setMousePos]     = useState({ x: 0, y: 0 })
  const [isHovering, setIsHovering] = useState(false)

  const labelToKey = (label: string) => AXES.find(a => a.label === label)?.key ?? ''

  return (
    <CardWrapper
      index={index} isDragging={isDragging} attributes={attributes} listeners={listeners}
    >
      {entries.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <span className="text-sm text-content-muted">No results found.</span>
        </div>
      ) : (
        <div
          className={`flex-1 min-h-0${onModelClick ? ' cursor-pointer' : ''}`}
          onMouseMove={(e) => setMousePos({ x: e.clientX, y: e.clientY })}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => { setIsHovering(false); setActiveData(null) }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart
              accessibilityLayer={false}
              data={chartData}
              margin={{ top: 10, right: 28, bottom: 10, left: 28 }}
              onMouseMove={(data: any) => {
                if (data?.activeLabel) {
                  setActiveData({ label: String(data.activeLabel), payload: data.activePayload ?? [] })
                } else {
                  setActiveData(null)
                }
              }}
              onMouseLeave={() => setActiveData(null)}
              onClick={onModelClick ? (data: any) => {
                const key = data?.activeLabel ? labelToKey(String(data.activeLabel)) : ''
                onModelClick(key)
              } : undefined}
            >
              <PolarGrid stroke="var(--color-border)" />
              <PolarAngleAxis
                dataKey="metric"
                tick={{ fill: 'var(--color-content-secondary)', fontSize: tickFontSize, fontWeight: 500 }}
              />
              <PolarRadiusAxis domain={[0, 1]} tick={false} axisLine={false} tickCount={4} />
              {entries.map((s, i) => (
                <Radar
                  key={s.id}
                  dataKey={s.id}
                  stroke={SERIES_COLORS[i % SERIES_COLORS.length]}
                  fill={SERIES_COLORS[i % SERIES_COLORS.length]}
                  fillOpacity={0.08}
                  strokeWidth={1.5}
                  isAnimationActive={false}
                  dot={false}
                />
              ))}
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}

      {isHovering && entries.length > 0 && mousePos.x > 0 && (() => {
        const tipX = Math.min(mousePos.x + 14, window.innerWidth - 200)
        const tipY = Math.min(mousePos.y - 10, window.innerHeight - 80)
        return createPortal(
          <div style={{ position: 'fixed', left: tipX, top: tipY, zIndex: 9999 }} className="pointer-events-none">
            <ChartTooltip header={activeData?.label} minWidth={160}>
              {(() => {
                if (activeData) {
                  const key = labelToKey(activeData.label)
                  return entries.map((s, i) => {
                    const v = key ? s.metrics[key] : null
                    return (
                      <ChartTooltipRow
                        key={s.id}
                        color={SERIES_COLORS[i % SERIES_COLORS.length]}
                        label={s.name}
                        value={typeof v === 'number' ? v.toFixed(3) : '-'}
                      />
                    )
                  })
                }
                return entries.map((s, i) => {
                  const vals = axes.map(a => typeof s.metrics[a.key] === 'number' ? s.metrics[a.key] as number : null).filter((v): v is number => v !== null)
                  const avg  = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null
                  return (
                    <ChartTooltipRow
                      key={s.id}
                      color={SERIES_COLORS[i % SERIES_COLORS.length]}
                      label={s.name}
                      value={avg !== null ? avg.toFixed(3) : '-'}
                    />
                  )
                })
              })()}
            </ChartTooltip>
          </div>,
          document.body
        )
      })()}

      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </CardWrapper>
  )
}
