import { useState, useRef, useCallback, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Cell, LabelList, Tooltip } from 'recharts'
import { getMetricMeta, SERIES_COLORS } from '../config/metricConfig'
import type { SizeLevel } from '../config/metricSizes'
import { CardWrapper, ResizeGrip, type CardHandleProps } from '../card/MetricCard'
import ChartTooltip, { ChartTooltipRow } from './ChartTooltip'

// ── Local comparison-series shape (kept in sync with the dashboard's shared type,
// but declared locally so this library stays free of app-only type imports) ────
export interface ComparisonSeries {
  id: string
  name: string
  metrics: Record<string, number | number[] | null>
  cmQuality?: 'exact' | 'estimated' | 'unavailable'
}

interface MetricBarGroupProps extends CardHandleProps {
  keys: string[]
  values: Record<string, number>
  entries?: ComparisonSeries[]
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
  onModelClick?: (modelId: string, metricKey?: string) => void
  onCardClick?: () => void
}

const BAR_FILLS = [
  'var(--color-status-info)',
  'var(--color-status-success)',
  'var(--color-status-warning)',
  'var(--color-status-purple)',
  'var(--color-status-orange)',
  'var(--color-status-pink)',
]

function TitleRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between shrink-0">
      <span className="text-xs font-semibold text-content-secondary uppercase tracking-wide">{children}</span>
    </div>
  )
}

export default function MetricBarGroup({
  keys, values, entries, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging, onModelClick, onCardClick,
}: MetricBarGroupProps) {
  const isMulti       = entries && entries.length > 0
  const isSingleMetric = isMulti && keys.length === 1

  const labelSize  = sizeLevel === 'lg' ? 11 : sizeLevel === 'md' ? 10 : 9
  const tickSize   = sizeLevel === 'lg' ? 10 : 9
  const yAxisWidth = sizeLevel === 'lg' ? 80 : sizeLevel === 'md' ? 62 : 48

  // ── Shared hover state ───────────────────────────────────────────────────────
  const [hoveredId, setHoveredId]             = useState<string | null>(null)
  const [hoveredMetricKey, setHoveredMetricKey] = useState<string | null>(null)
  const [mousePos, setMousePos]               = useState({ x: 0, y: 0 })
  const containerRef                          = useRef<HTMLDivElement>(null)
  const barRectsRef                           = useRef<Array<{ id: string; metricKey?: string; baseY: number; baseH: number }>>([])

  // Maps metric display name → key for multi-metric hover detection
  const displayNameToKey = useMemo(
    () => Object.fromEntries(keys.map(k => [getMetricMeta(k).displayName, k])),
    [keys],
  )

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    setMousePos({ x: e.clientX, y: e.clientY })
    const el = containerRef.current
    if (!el) return
    const mouseY = e.clientY - el.getBoundingClientRect().top
    let found: string | null = null
    let foundMetricKey: string | null = null
    for (const { id, metricKey, baseY, baseH } of barRectsRef.current) {
      if (mouseY >= baseY && mouseY <= baseY + baseH) { found = id; foundMetricKey = metricKey ?? null; break }
    }
    setHoveredId(found)
    setHoveredMetricKey(foundMetricKey)
  }, [])

  // ── Single-metric multi-model data ───────────────────────────────────────────
  // One row per model, Y-axis = model name, bar = metric value.
  const modelBarsData = isSingleMetric
    ? entries!.map((s, i) => ({
        id:    s.id,
        name:  s.name,
        value: typeof s.metrics[keys[0]] === 'number' ? Math.max(0, Math.min(1, s.metrics[keys[0]] as number)) : 0,
        color: SERIES_COLORS[i % SERIES_COLORS.length],
      }))
    : []

  // ── Multi-metric multi-model data ────────────────────────────────────────────
  // One row per metric key, bars = models side-by-side.
  const multiData = isMulti && !isSingleMetric
    ? keys.map(key => {
        const row: Record<string, string | number> = { name: getMetricMeta(key).displayName }
        for (const s of entries!) row[s.id] = typeof s.metrics[key] === 'number' ? Math.max(0, Math.min(1, s.metrics[key] as number)) : 0
        return row
      })
    : []

  const maxBarSize = sizeLevel === 'lg' ? 30 : sizeLevel === 'md' ? 22 : 16

  // ── Multi-series series hover (multi-metric mode) ────────────────────────────
  const hoveredSeries      = !isSingleMetric && isMulti && hoveredId ? entries!.find(s => s.id === hoveredId) ?? null : null
  const hoveredSeriesIndex = hoveredSeries ? entries!.indexOf(hoveredSeries) : -1
  const hoveredColor       = hoveredSeriesIndex >= 0 ? SERIES_COLORS[hoveredSeriesIndex % SERIES_COLORS.length] : undefined

  const barShape = useCallback((fill: string, seriesId: string) => (props: any) => {
    const metricKey = displayNameToKey[props.name as string]
    barRectsRef.current.push({ id: seriesId, metricKey, baseY: props.y, baseH: props.height })
    const isHovered = hoveredId === seriesId
    const hasHover  = hoveredId !== null
    const h    = isHovered ? Math.min(props.height * 1.5, props.height + 10) : props.height
    const yAdj = props.y + (props.height - h) / 2
    return (
      <rect
        x={props.x} y={yAdj} width={props.width} height={Math.max(2, h)}
        fill={fill}
        fillOpacity={isHovered ? 1 : hasHover ? 0.25 : 0.82}
        rx={2}
        style={isHovered ? { filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.3))' } : undefined}
      />
    )
  }, [hoveredId])

  // ── Single-series mode ───────────────────────────────────────────────────────
  const [hoveredName, setHoveredName]   = useState<string | null>(null)
  const singleContainerRef             = useRef<HTMLDivElement>(null)

  const singleData = !isMulti
    ? keys.map(key => ({
        name:  getMetricMeta(key).displayName,
        value: Math.max(0, Math.min(1, values[key] ?? 0)),
        raw:   values[key] ?? 0,
      }))
    : []

  const handleSingleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = singleContainerRef.current
    if (!el || singleData.length === 0) return
    const rect = el.getBoundingClientRect()
    const yRel = (e.clientY - rect.top - 4) / (rect.height - 8)
    if (yRel < 0 || yRel > 1) { setHoveredName(null); return }
    const idx = Math.min(singleData.length - 1, Math.floor(yRel * singleData.length))
    setHoveredName(singleData[idx].name)
  }, [singleData])

  return (
    <CardWrapper index={index} isDragging={isDragging} attributes={attributes} listeners={listeners}>

      {isSingleMetric ? (
        /* ── Single-metric: one bar per model, Y-axis = model names ── */
        <>
          <TitleRow>{getMetricMeta(keys[0]).displayName}</TitleRow>
          <div
            ref={containerRef}
            className={`flex-1 min-h-0 relative${onModelClick ? ' cursor-pointer' : ''}`}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoveredId(null)}
            onClick={onModelClick && hoveredId !== null ? (e) => { e.stopPropagation(); onModelClick(hoveredId, keys[0]) } : undefined}
          >
            {(() => { barRectsRef.current = []; return null })()}
            <div className="absolute inset-0" style={{ pointerEvents: 'none' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={modelBarsData}
                  layout="vertical"
                  margin={{ top: 4, right: 56, bottom: 4, left: 6 }}
                  maxBarSize={sizeLevel === 'lg' ? 56 : sizeLevel === 'md' ? 32 : 16}
                  barCategoryGap="25%"
                >
                  <XAxis type="number" domain={[0, 1]} hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={0}
                    tick={false}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Bar
                    dataKey="value"
                    isAnimationActive={false}
                    shape={(props: any) => {
                      const entry = modelBarsData[props.index]
                      if (entry) barRectsRef.current.push({ id: entry.id, baseY: props.y, baseH: props.height })
                      const isHovered = hoveredId === entry?.id
                      const h    = isHovered ? Math.min(props.height * 1.5, props.height + 10) : props.height
                      const yAdj = props.y + (props.height - h) / 2
                      return (
                        <rect
                          x={props.x} y={yAdj}
                          width={props.width} height={Math.max(2, h)}
                          fill={entry?.color ?? 'var(--color-status-info)'}
                          fillOpacity={isHovered ? 1 : hoveredId ? 0.5 : 0.85}
                          rx={2}
                        />
                      )
                    }}
                  >
                    {/* model name inside the bar */}
                    <LabelList
                      dataKey="name"
                      content={(props: any) => {
                        const { x = 0, y = 0, width = 0, height = 0, index: i = 0 } = props
                        if (Number(width) < 40) return null
                        const entry = modelBarsData[Number(i)]
                        const isHovered = hoveredId === entry?.id
                        return (
                          <text
                            x={Number(x) + 5}
                            y={Number(y) + Number(height) / 2}
                            dominantBaseline="middle"
                            fill="var(--color-content)"
                            fontSize={isHovered ? labelSize + 2 : labelSize}
                            fontFamily="JetBrains Mono, monospace"
                            fontWeight={isHovered ? 800 : 600}
                            opacity={isHovered ? 1 : hoveredId ? 0.25 : 0.82}
                            stroke="var(--color-border)"
                            strokeWidth={2}
                            paintOrder="stroke fill"
                          >
                            {entry?.name}
                          </text>
                        )
                      }}
                    />
                    {/* numeric value to the right of the bar */}
                    <LabelList
                      dataKey="value"
                      content={(props: any) => {
                        const { x = 0, y = 0, width = 0, height = 0, value = 0, index: i = 0 } = props
                        const entry = modelBarsData[Number(i)]
                        const isHovered = hoveredId === entry?.id
                        return (
                          <text
                            x={Number(x) + Number(width) + 6}
                            y={Number(y) + Number(height) / 2}
                            dominantBaseline="middle"
                            fill={entry?.color ?? 'var(--color-status-info)'}
                            fontSize={isHovered ? labelSize + 2 : labelSize}
                            fontFamily="JetBrains Mono, monospace"
                            fontWeight={isHovered ? 800 : 600}
                            opacity={hoveredId && !isHovered ? 0.4 : 1}
                            stroke="var(--color-border)"
                            strokeWidth={2}
                            paintOrder="stroke fill"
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
          </div>

          {hoveredId && (() => {
            const hovered = modelBarsData.find(m => m.id === hoveredId)
            if (!hovered) return null
            const tipX = Math.min(mousePos.x + 14, window.innerWidth  - 210)
            const tipY = Math.min(mousePos.y - 10,  window.innerHeight - 60)
            return createPortal(
              <div style={{ position: 'fixed', left: tipX, top: tipY, zIndex: 9999 }} className="pointer-events-none">
                <ChartTooltip minWidth={170}>
                  <div className="flex items-center gap-1.5 pb-0.5">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: hovered.color }} />
                    <span className="text-content-secondary font-mono text-[10px] truncate">{hovered.name}</span>
                  </div>
                  <ChartTooltipRow
                    color={hovered.color}
                    label={getMetricMeta(keys[0]).displayName}
                    value={hovered.value.toFixed(4)}
                  />
                </ChartTooltip>
              </div>,
              document.body
            )
          })()}
        </>

      ) : isMulti ? (
        /* ── Multi-metric: Y-axis = metric names, bars = models ── */
        <>
          <TitleRow>{keys.map(k => getMetricMeta(k).displayName).join(' · ')}</TitleRow>
          <div
            ref={containerRef}
            className={`flex-1 min-h-0 relative${onModelClick ? ' cursor-pointer' : ''}`}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoveredId(null)}
            onClick={onModelClick && hoveredId !== null ? (e) => { e.stopPropagation(); onModelClick(hoveredId, hoveredMetricKey ?? undefined) } : undefined}
          >
            {(() => { barRectsRef.current = []; return null })()}
            <div className="absolute inset-0" style={{ pointerEvents: 'none' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={multiData}
                  layout="vertical"
                  margin={{ top: 4, right: 8, bottom: 4, left: 0 }}
                  barCategoryGap="10%"
                  barGap={5}
                >
                  <XAxis
                    type="number"
                    domain={[0, 1]}
                    ticks={[0, 0.5, 1]}
                    tick={{ fill: 'var(--color-content-muted)', fontSize: 9 }}
                    axisLine={{ stroke: 'var(--color-border)' }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={72}
                    tick={{ fill: 'var(--color-content-secondary)', fontSize: tickSize }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip cursor={false} content={() => null} />
                  {entries!.map((s, i) => {
                    const color  = SERIES_COLORS[i % SERIES_COLORS.length]
                    const isHov  = hoveredId === s.id
                    const hasHov = hoveredId !== null
                    return (
                      <Bar
                        key={s.id}
                        dataKey={s.id}
                        fill={color}
                        isAnimationActive={false}
                        maxBarSize={maxBarSize}
                        shape={barShape(color, s.id)}
                      >
                        <LabelList
                          dataKey={s.id}
                          content={(props: any) => {
                            if (sizeLevel === 'sm' || Number(props.width ?? 0) < 40) return null
                            return (
                              <text
                                x={Number(props.x) + 5}
                                y={Number(props.y) + Number(props.height) / 2}
                                dominantBaseline="middle"
                                fill="var(--color-content)"
                                fontSize={isHov ? labelSize + 2 : labelSize}
                                fontFamily="JetBrains Mono, monospace"
                                fontWeight={isHov ? 800 : 600}
                                opacity={isHov ? 1 : hasHov ? 0.25 : 0.82}
                                stroke="var(--color-border)"
                                strokeWidth={2}
                                paintOrder="stroke fill"
                              >
                                {s.name}
                              </text>
                            )
                          }}
                        />
                      </Bar>
                    )
                  })}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {hoveredSeries && hoveredColor && (() => {
            const tipX = Math.min(mousePos.x + 14, window.innerWidth  - 210)
            const tipY = Math.min(mousePos.y - 10,  window.innerHeight - 40 - keys.length * 20)
            return createPortal(
              <div style={{ position: 'fixed', left: tipX, top: tipY, zIndex: 9999 }} className="pointer-events-none">
                <ChartTooltip minWidth={190}>
                  <div className="flex items-center gap-1.5 pb-0.5">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: hoveredColor }} />
                    <span className="text-content-secondary font-mono text-[10px] truncate">{hoveredSeries.name}</span>
                  </div>
                  {keys.map(key => {
                    const v = hoveredSeries.metrics[key]
                    return (
                      <ChartTooltipRow
                        key={key}
                        color={hoveredColor}
                        label={getMetricMeta(key).displayName}
                        value={typeof v === 'number' ? v.toFixed(4) : '-'}
                      />
                    )
                  })}
                </ChartTooltip>
              </div>,
              document.body
            )
          })()}
        </>

      ) : (
        /* ── Single-series: fixed values, Y-axis = metric names ── */
        <div
          ref={singleContainerRef}
          className={`flex-1 min-h-0 relative${onCardClick ? ' cursor-pointer' : ''}`}
          onMouseMove={handleSingleMouseMove}
          onMouseLeave={() => setHoveredName(null)}
          onClick={onCardClick}
        >
          <div className="absolute inset-0" style={{ pointerEvents: 'none' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={singleData}
                layout="vertical"
                margin={{ top: 4, right: 56, bottom: 4, left: 0 }}
                maxBarSize={sizeLevel === 'lg' ? 56 : sizeLevel === 'md' ? 32 : 16}
                barCategoryGap="25%"
              >
                <XAxis type="number" domain={[0, 1]} hide />
                <Tooltip cursor={false} content={() => null} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={yAxisWidth}
                  tick={{ fill: 'var(--color-content-secondary)', fontSize: sizeLevel === 'lg' ? 12 : sizeLevel === 'md' ? 10 : 9 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Bar
                  dataKey="value"
                  background={{ fill: 'var(--color-surface-inset)' }}
                  isAnimationActive={false}
                  shape={(props: any) => {
                    const isHovered = props.name === hoveredName
                    const h    = isHovered ? Math.min(props.height * 1.5, props.height + 10) : props.height
                    const yAdj = props.y + (props.height - h) / 2
                    return (
                      <rect
                        x={props.x} y={yAdj}
                        width={props.width} height={Math.max(2, h)}
                        fill={props.fill}
                        fillOpacity={isHovered ? 1 : hoveredName ? 0.5 : 0.85}
                        rx={2}
                      />
                    )
                  }}
                >
                  {singleData.map((_, i) => (
                    <Cell key={i} fill={BAR_FILLS[i % BAR_FILLS.length]} />
                  ))}
                  <LabelList
                    dataKey="raw"
                    content={(props: any) => {
                      const { x = 0, y = 0, width = 0, height = 0, value = 0, index: i = 0 } = props
                      const isHovered = singleData[Number(i)]?.name === hoveredName
                      return (
                        <text
                          x={Number(x) + Number(width) + 6}
                          y={Number(y) + Number(height) / 2}
                          dominantBaseline="middle"
                          fill={BAR_FILLS[Number(i) % BAR_FILLS.length]}
                          fontSize={isHovered ? labelSize + 2 : labelSize}
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight={isHovered ? 800 : 600}
                          opacity={hoveredName && !isHovered ? 0.4 : 1}
                          stroke="var(--color-border)"
                          strokeWidth={2}
                          paintOrder="stroke fill"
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
        </div>
      )}

      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </CardWrapper>
  )
}
