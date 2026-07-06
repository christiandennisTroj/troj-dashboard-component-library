import { useState, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts'
import { getMetricMeta, getMetricQuality, getMetricQualityScore, QUALITY_TOKENS, SERIES_COLORS } from '../config/metricConfig'
import type { SizeLevel } from '../config/metricSizes'
import { CardWrapper, ResizeGrip, type CardHandleProps } from '../card/MetricCard'
import ChartTooltip, { ChartTooltipRow } from './ChartTooltip'
import InfoTip from '../../display/tooltips/InfoTip'

// ── Local comparison-series shape (kept in sync with the dashboard's shared type,
// but declared locally so this library stays free of app-only type imports) ────
export interface ComparisonSeries {
  id: string
  name: string
  metrics: Record<string, number | number[] | null>
  cmQuality?: 'exact' | 'estimated' | 'unavailable'
}

// ── Multi-series ring layout constants ────────────────────────────────────────
const OUTER_MAX   = 88
const INNER_MIN   = 12
const RING_GAP    = 2
const START_ANGLE = 130
const HOVER_GROW  = 2.5

function ringBounds(index: number, total: number): { innerR: number; outerR: number } {
  const ringWidth = (OUTER_MAX - INNER_MIN - RING_GAP * (total - 1)) / Math.max(total, 1)
  const outerR    = OUTER_MAX - index * (ringWidth + RING_GAP)
  const innerR    = outerR - ringWidth
  return { innerR, outerR }
}

const TEXT_ANGLE_RAD = 128 * Math.PI / 180
const TEXT_COS       = Math.cos(TEXT_ANGLE_RAD)
const TEXT_SIN       = Math.sin(TEXT_ANGLE_RAD)

const LABEL_FONT_SIZE: Record<SizeLevel, number> = { sm: 9,  tall: 9,  md: 16, lg: 26 }
const LABEL_RING_PAD:  Record<SizeLevel, number> = { sm: 5,  tall: 5,  md: 8,  lg: 12 }

function makeRingLabel(
  entryValue: number,
  modelName: string,
  ringIndex: number,
  cardId: string,
  sizeLevel: SizeLevel,
  ringWidthPct: number,
) {
  const maxFontSize = LABEL_FONT_SIZE[sizeLevel]
  const maxRingPad  = LABEL_RING_PAD[sizeLevel]

  return function RingLabel({ cx, cy, innerRadius, index: cellIndex }: {
    cx: number; cy: number; innerRadius: number; index: number
  }) {
    if (cellIndex !== 0) return null
    const ringWidthPx = (ringWidthPct / 100) * Math.min(cx, cy)
    const fontSize    = Math.min(maxFontSize, Math.floor(ringWidthPx * 0.65))
    if (fontSize < 5) return null
    const ringPad = Math.min(maxRingPad, ringWidthPx * 0.15)
    const r      = innerRadius + ringPad
    const startX = cx + r * TEXT_COS
    const startY = cy - r * TEXT_SIN
    const midX   = cx - r * TEXT_COS
    const midY   = cy + r * TEXT_SIN
    const pathId = `${cardId}-ring-path-${ringIndex}`
    const d      = `M ${startX} ${startY} A ${r} ${r} 0 0 1 ${midX} ${midY} A ${r} ${r} 0 0 1 ${startX} ${startY}`
    return (
      <g>
        <path id={pathId} d={d} fill="none" stroke="none" />
        <text fontSize={fontSize} fontWeight={700} fill="var(--color-content)"
          stroke="var(--color-border)" strokeWidth={2} paintOrder="stroke fill">
          <textPath href={`#${pathId}`} startOffset="0%" textAnchor="start">
            {`${entryValue.toFixed(3)}  ${modelName}`}
          </textPath>
        </text>
      </g>
    )
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

interface MetricDonutProps extends CardHandleProps {
  metricKey: string
  value: number | null
  tip?: string
  entries?: ComparisonSeries[]
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
  onModelClick?: (modelId: string) => void
}

export default function MetricDonut({
  metricKey, value, tip, entries, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging, onModelClick,
}: MetricDonutProps) {
  const isMulti = entries && entries.length > 0
  const meta    = getMetricMeta(metricKey)

  // all hooks must be declared unconditionally before any early returns
  const [hoveredRing, setHoveredRing] = useState<number | null>(null)
  const [mousePos, setMousePos]       = useState({ x: 0, y: 0 })
  const [hovered, setHovered]         = useState(false)
  const chartRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    setMousePos({ x: e.clientX, y: e.clientY })
    if (!isMulti || !entries) return
    const el = chartRef.current
    if (!el) return
    const rect    = el.getBoundingClientRect()
    const cx      = rect.left + rect.width  / 2
    const cy      = rect.top  + rect.height / 2
    const dist    = Math.sqrt((e.clientX - cx) ** 2 + (e.clientY - cy) ** 2)
    const base    = Math.min(rect.width, rect.height) / 2
    const distPct = (dist / base) * 100

    let found: number | null = null
    for (let i = 0; i < entries.length; i++) {
      const { innerR, outerR } = ringBounds(i, entries.length)
      if (distPct >= innerR - RING_GAP / 2 && distPct <= outerR + RING_GAP / 2) {
        found = i; break
      }
    }
    setHoveredRing(found)
  }, [isMulti, entries])

  if (isMulti) {
    const cardId = `donut-${metricKey}-${index}`
    return (
      <CardWrapper index={index} isDragging={isDragging} attributes={attributes} listeners={listeners}>
        <div className="flex items-center justify-between shrink-0">
          <span className="text-xs font-semibold text-content-secondary uppercase tracking-wide">{meta.displayName}</span>
        </div>

        {entries!.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <span className="text-sm text-content-muted">No results found.</span>
          </div>
        ) : (
          <div
            ref={chartRef}
            className={`flex-1 min-h-0 relative${onModelClick ? ' cursor-pointer' : ''}`}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoveredRing(null)}
            onClick={onModelClick && hoveredRing !== null ? (e) => { e.stopPropagation(); onModelClick(entries![hoveredRing].id) } : undefined}
          >
            <div className="absolute inset-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart accessibilityLayer={false} margin={{ top: 0, right: 0, bottom: 0, left: 0 }} style={onModelClick ? { cursor: 'pointer' } : undefined}>
                  {entries!.map((s, i) => {
                    const rawVal = typeof s.metrics[metricKey] === 'number' ? s.metrics[metricKey] as number : 0
                    const fill   = Math.max(0, Math.min(1, rawVal))
                    const { innerR, outerR } = ringBounds(i, entries!.length)
                    const ringWidthPct  = outerR - innerR
                    const isHovered     = hoveredRing === i
                    const displayInner  = isHovered ? Math.max(INNER_MIN, innerR - 1) : innerR
                    const displayOuter  = isHovered ? outerR + HOVER_GROW : outerR
                    const stroke        = SERIES_COLORS[i % SERIES_COLORS.length]
                    const pieData       = [{ value: fill }, { value: 1 - fill }]
                    return (
                      <Pie
                        key={s.id}
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        startAngle={START_ANGLE}
                        endAngle={START_ANGLE - 360}
                        innerRadius={`${displayInner}%`}
                        outerRadius={`${displayOuter}%`}
                        dataKey="value"
                        isAnimationActive={false}
                        strokeWidth={0}
                        label={makeRingLabel(rawVal, s.name, i, cardId, sizeLevel, ringWidthPct)}
                        labelLine={false}
                        style={isHovered ? { filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.45))' } : undefined}
                      >
                        <Cell fill={stroke} fillOpacity={isHovered ? 1 : 0.8} />
                        <Cell fill="var(--color-surface-inset)" fillOpacity={isHovered ? 0.5 : 1} />
                      </Pie>
                    )
                  })}
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {hoveredRing !== null && hoveredRing < entries!.length && mousePos.x > 0 && (() => {
          const s      = entries![hoveredRing]
          const rawVal = typeof s.metrics[metricKey] === 'number' ? s.metrics[metricKey] as number : null
          const color  = SERIES_COLORS[hoveredRing % SERIES_COLORS.length]
          const tipX   = Math.min(mousePos.x + 14, window.innerWidth - 180)
          const tipY   = Math.min(mousePos.y - 10, window.innerHeight - 70)
          return createPortal(
            <div style={{ position: 'fixed', left: tipX, top: tipY, zIndex: 9999 }} className="pointer-events-none">
              <ChartTooltip minWidth={150}>
                <div className="flex items-center gap-1.5 pb-0.5">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  <span className="text-content-secondary font-mono text-[10px] truncate">{s.name}</span>
                </div>
                <ChartTooltipRow color={color} label={meta.displayName} value={rawVal !== null ? rawVal.toFixed(4) : '-'} />
              </ChartTooltip>
            </div>,
            document.body,
          )
        })()}

        {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
      </CardWrapper>
    )
  }

  // ── Single-series: donut with quality color ──────────────────────────────────
  const undefinedMetric = value == null
  const quality = undefinedMetric ? 'warning' : getMetricQuality(value, meta.direction)
  const score   = undefinedMetric ? 0 : getMetricQualityScore(value, meta.direction)
  const tokens  = QUALITY_TOKENS[quality]

  const pct          = Math.round(score * 100)
  const displayValue = undefinedMetric ? 'N/A' : Number.isInteger(value) ? String(value) : value.toFixed(4)
  const pieData      = [{ value: score }, { value: 1 - score }]

  const pctSz  = sizeLevel === 'lg' ? 'text-6xl' : sizeLevel === 'md' ? 'text-4xl' : 'text-xl'
  const nameSz = sizeLevel === 'lg' ? 'text-base' : sizeLevel === 'md' ? 'text-sm'  : 'text-xs'

  return (
    <CardWrapper index={index} isDragging={isDragging} attributes={attributes} listeners={listeners}>
      <div className="flex flex-col flex-1 min-h-0 p-3 gap-2">
        <div className="flex items-center gap-1.5">
          <span className={`${nameSz} font-medium text-content-secondary`}>{meta.displayName}</span>
          {tip && <InfoTip text={tip} size={12} />}
        </div>

        <div
          className="flex-1 min-h-0 relative"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <Tooltip
                content={({ active }) => {
                  if (!active) return null
                  return (
                    <ChartTooltip minWidth={130}>
                      <p className="text-content-secondary font-medium">{meta.displayName}</p>
                      <p className="font-mono tabular-nums font-semibold" style={{ color: tokens.stroke }}>
                        {displayValue}
                      </p>
                      <p className="text-content-muted">{undefinedMetric ? '-' : `${pct}% quality`}</p>
                    </ChartTooltip>
                  )
                }}
              />
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                startAngle={90}
                endAngle={-270}
                innerRadius={hovered ? '60%' : '63%'}
                outerRadius={hovered ? '85%' : '81%'}
                dataKey="value"
                isAnimationActive={false}
                strokeWidth={0}
                style={hovered ? { filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.35))' } : undefined}
              >
                <Cell fill={tokens.stroke} fillOpacity={hovered ? 1 : 0.85} />
                <Cell fill="var(--color-surface-inset)" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`font-mono font-bold tabular-nums ${pctSz} ${undefinedMetric ? 'text-content-muted' : tokens.text}`} style={{ WebkitTextStroke: '2px var(--color-border)', paintOrder: 'stroke fill' }}>
              {undefinedMetric ? '-' : (value as number).toFixed(3)}
            </span>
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
