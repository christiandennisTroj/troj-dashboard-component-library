import { useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { ResponsiveContainer, PieChart, Pie, Cell, Customized } from 'recharts'
import { CardWrapper, ResizeGrip, type CardHandleProps } from '../card/MetricCard'
import type { SizeLevel } from '../config/metricSizes'
import { getMetricMeta } from '../config/metricConfig'
import ChartTooltip, { ChartTooltipRow } from './ChartTooltip'
import InfoTip from '../../display/tooltips/InfoTip'

// ── Local types (kept in sync with the dashboard's shared types, but declared
// locally so this library stays free of app-only type imports) ────────────────
export interface ComparisonSeries {
  id: string
  name: string
  metrics: Record<string, number | number[] | null>
  cmQuality?: 'exact' | 'estimated' | 'unavailable'
}

// Minimal per-model entry shape used by MCCMultiGaugeSVG (mirrors the fields of
// the dashboard's DashboardTopModelEntry that this component actually reads).
export interface MCCGaugeEntry {
  rank:        number
  model_id:    string
  model_hf_id: string
  model_name:  string
  value:       number
}

// Per-model ring colors - must match SERIES_COLORS in metricConfig
export const RING_COLORS = [
  'var(--color-status-success)',
  'var(--color-status-info)',
  'var(--color-status-warning)',
  'var(--color-status-purple)',
  'var(--color-status-orange)',
]

function mccQuality(v: number): 'success' | 'warning' | 'danger' {
  if (v < 0)   return 'danger'
  if (v < 0.5) return 'warning'
  return 'success'
}

const QUALITY_COLOR = {
  success: 'var(--color-status-success)',
  warning: 'var(--color-status-warning)',
  danger:  'var(--color-status-danger)',
} as const

// Recharts PieChart angle convention:
//   180° = 9 o'clock (−1),  90° = 12 o'clock (0),  0° = 3 o'clock (+1)
//   Clockwise sweep: numerically decreasing endAngle relative to startAngle.
const GAUGE_START = 180   // −1 endpoint
const GAUGE_END   = 0     // +1 endpoint

// Single-gauge layout (all radii as % of refR = Math.min(cx, cy))
const CY_SINGLE  = '65%'  // arc pivot at 65% of chart height
const INNER_R    = '72%'  // inner edge of track
const OUTER_R    = '89%'  // outer edge of track
const NEEDLE_R   = 0.66   // needle length (fraction of refR, inside inner edge)

// Multi-ring layout
const CY_MULTI        = '78%'
const CY_MULTI_NUM    = 0.78   // numeric CY_MULTI - keep in sync; used in overlay and hover math
const GAUGE_OUTER_MAX = 0.92   // outermost ring outer edge (fraction of refR)
const GAUGE_INNER_MIN = 0.30   // innermost ring inner edge (fraction of refR)
const RING_GAP        = 0.018  // fixed gap between adjacent rings (fraction of refR)

// Compute [inner, outer] fractions for ring `index` when `total` rings are shown.
// Pins the outermost at GAUGE_OUTER_MAX and innermost inner edge at GAUGE_INNER_MIN.
function gaugeBounds(index: number, total: number): [number, number] {
  const ringWidth = (GAUGE_OUTER_MAX - GAUGE_INNER_MIN - RING_GAP * (total - 1)) / Math.max(total, 1)
  const outer     = GAUGE_OUTER_MAX - index * (ringWidth + RING_GAP)
  return [outer - ringWidth, outer]
}

// Hover expand: outer grows, inner shrinks by half as much (fractions of refR)
const HOVER_GROW = 0.02

// Max font sizes and ring-inner padding for arc labels at each sizeLevel
const LABEL_FONT_SIZE: Record<SizeLevel, number> = { sm: 11, tall: 11, md: 15, lg: 22 }
const LABEL_RING_PAD:  Record<SizeLevel, number> = { sm: 3,  tall: 3,  md: 5,  lg: 8  }

// Map MCC value to Recharts angle (degrees, CCW from 3 o'clock)
function mccToAngle(v: number) { return 90 - v * 90 }

// Compute fill arc start/end angles from a clamped MCC value
function fillAngles(clamped: number): [number, number] {
  const va = mccToAngle(clamped)
  return clamped >= 0 ? [90, va] : [va, 90]
}

// ── makeGaugeRingLabel ────────────────────────────────────────────────────────
// Factory: returns a Recharts Pie label renderer for one ring.
// Renders two quarter-circle textPath arcs:
//   • Left arc  (9 o'clock → 12 o'clock): decimal value, ending near zero mark
//   • Right arc (12 o'clock → 3 o'clock): model name, starting near zero mark

interface RingLabelProps {
  cx?: number; cy?: number
  innerRadius?: number; outerRadius?: number
}

function makeGaugeRingLabel(
  value: number,
  modelName: string,
  ringIndex: number,
  uid: string,
  sizeLevel: SizeLevel,
) {
  const maxFontSize = LABEL_FONT_SIZE[sizeLevel]
  const maxRingPad  = LABEL_RING_PAD[sizeLevel]

  return function GaugeRingLabel({ cx = 0, cy = 0, innerRadius = 0, outerRadius = 0 }: RingLabelProps) {
    const ringWidthPx = outerRadius - innerRadius
    const fontSize    = Math.min(maxFontSize, Math.floor(ringWidthPx * 0.65))
    if (!cx || !cy || fontSize < 5 || innerRadius < 20) return null

    const ringPad = Math.min(maxRingPad, ringWidthPx * 0.15)
    const r       = innerRadius + ringPad

    // Left quarter: 9 o'clock → 12 o'clock (SVG clockwise, sweep-flag=1)
    const leftId  = `${uid}-gl-${ringIndex}`
    const dLeft   = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx} ${cy - r}`

    // Right quarter: 12 o'clock → 3 o'clock (SVG clockwise, sweep-flag=1)
    const rightId = `${uid}-gr-${ringIndex}`
    const dRight  = `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`

    return (
      <g style={{ pointerEvents: 'none' }}>
        <path id={leftId}  d={dLeft}  fill="none" stroke="none" />
        <path id={rightId} d={dRight} fill="none" stroke="none" />
        {/* Decimal value - ends near zero mark (12 o'clock) on the left arc */}
        <text fontSize={fontSize} fontWeight={700} fill="var(--color-content)"
          stroke="var(--color-border)" strokeWidth={2} paintOrder="stroke fill">
          <textPath href={`#${leftId}`} startOffset="95%" textAnchor="end">
            {value.toFixed(3)}
          </textPath>
        </text>
        {/* Model name - starts near zero mark (12 o'clock) on the right arc */}
        <text fontSize={fontSize} fontWeight={700} fill="var(--color-content)"
          stroke="var(--color-border)" strokeWidth={2} paintOrder="stroke fill">
          <textPath href={`#${rightId}`} startOffset="5%" textAnchor="start">
            {modelName}
          </textPath>
        </text>
      </g>
    )
  }
}

// ── Single-gauge SVG overlay (needle, pivot, zero tick, labels) ───────────────
// Rendered via Customized - receives chart width & height from Recharts.

interface SingleOverlayProps {
  width?: number
  height?: number
  clamped: number
  showLabels: boolean
  labelFontSz: number
  undefinedMetric: boolean
  hovered: boolean
}

function SingleGaugeOverlay({ width = 0, height = 0, clamped, showLabels, labelFontSz, undefinedMetric, hovered }: SingleOverlayProps) {
  if (!width || !height) return null

  const outerFrac = hovered ? 0.935 : 0.891
  const cx     = width * 0.5
  const cy     = height * 0.65
  const refR   = Math.min(cx, cy)
  const outerR = refR * outerFrac
  const innerR = refR * (hovered ? 0.682 : 0.715)
  const nR     = refR * NEEDLE_R

  const rad  = mccToAngle(clamped) * Math.PI / 180
  const tipX = cx + nR * Math.cos(rad)
  const tipY = cy - nR * Math.sin(rad)

  return (
    <g>
      {/* Zero gap - surface-colour notch through both arc layers */}
      <line x1={cx} y1={cy - outerR} x2={cx} y2={cy - innerR}
        stroke="var(--color-surface)" strokeWidth="2.5" />

      {showLabels && (
        <>
          <text x={cx - outerR} y={cy + 14} textAnchor="middle" fontSize={labelFontSz}
            fontFamily="var(--font-mono)" fill="var(--color-content-muted)"
            stroke="var(--color-border)" strokeWidth={2} paintOrder="stroke fill">-1</text>
          <text x={cx} y={cy - outerR - 5} textAnchor="middle" fontSize={labelFontSz}
            fontFamily="var(--font-mono)" fill="var(--color-content-muted)"
            stroke="var(--color-border)" strokeWidth={2} paintOrder="stroke fill">0</text>
          <text x={cx + outerR} y={cy + 14} textAnchor="middle" fontSize={labelFontSz}
            fontFamily="var(--font-mono)" fill="var(--color-content-muted)"
            stroke="var(--color-border)" strokeWidth={2} paintOrder="stroke fill">+1</text>
        </>
      )}

      {!undefinedMetric && (
        <line x1={cx} y1={cy} x2={tipX} y2={tipY}
          stroke="var(--color-content)" strokeWidth={hovered ? 3 : 2.5} strokeLinecap="round" />
      )}

      <circle cx={cx} cy={cy} r={hovered ? 6 : 5}
        fill={undefinedMetric ? 'var(--color-content-muted)' : 'var(--color-content)'} />
    </g>
  )
}

// ── MCCGaugeSVG - single-value speedometer ────────────────────────────────────

export function MCCGaugeSVG({ value, sizeLevel, onGaugeClick }: { value: number | null; sizeLevel: SizeLevel; onGaugeClick?: () => void }) {
  const undefinedMetric = value == null
  const clamped = undefinedMetric ? 0 : Math.max(-1, Math.min(1, value))

  const displayValue = undefinedMetric ? 'N/A' : value!.toFixed(4)
  const quality      = undefinedMetric ? 'warning' : mccQuality(value!)
  const valueColor   = QUALITY_COLOR[quality]

  const showLabels  = sizeLevel !== 'sm'
  const labelFontSz = sizeLevel === 'lg' ? 12 : 10
  const valueFontSz = sizeLevel === 'lg' ? 19 : sizeLevel === 'md' ? 17 : 13

  const hasFill    = !undefinedMetric && Math.abs(clamped) > 0.005
  const [fStart, fEnd] = fillAngles(clamped)
  const fillColor  = clamped >= 0 ? 'var(--color-status-success)' : 'var(--color-status-danger)'
  const fillOpacity = clamped < 0 ? 0.5 : 1

  const [hovered, setHovered] = useState(false)
  const innerR = hovered ? '68%' : INNER_R
  const outerR = hovered ? '94%' : OUTER_R

  return (
    <div
      className={`relative w-full h-full${onGaugeClick ? ' cursor-pointer' : ''}`}
      aria-label={`MCC gauge: ${displayValue}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onGaugeClick}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          {/* Grey background track */}
          <Pie
            data={[{ value: 1 }]} dataKey="value"
            cx="50%" cy={CY_SINGLE}
            startAngle={GAUGE_START} endAngle={GAUGE_END}
            innerRadius={innerR} outerRadius={outerR}
            isAnimationActive={false} strokeWidth={0}
          >
            <Cell fill="var(--color-surface-inset)" />
          </Pie>

          {/* Colored fill from 0 toward value */}
          {hasFill && (
            <Pie
              data={[{ value: 1 }]} dataKey="value"
              cx="50%" cy={CY_SINGLE}
              startAngle={fStart} endAngle={fEnd}
              innerRadius={innerR} outerRadius={outerR}
              isAnimationActive={false} strokeWidth={0}
              style={hovered ? { filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.35))' } : undefined}
            >
              <Cell fill={fillColor} fillOpacity={hovered ? 1 : fillOpacity} />
            </Pie>
          )}

          {/* Needle, pivot dot, zero tick, scale labels */}
          <Customized
            component={SingleGaugeOverlay}
            clamped={clamped}
            showLabels={showLabels}
            labelFontSz={labelFontSz}
            undefinedMetric={undefinedMetric}
            hovered={hovered}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Value text below the pivot at ~74% of chart height */}
      <div
        className="absolute inset-x-0 flex justify-center pointer-events-none"
        style={{ top: '74%' }}
      >
        <span
          className={`font-mono font-bold tabular-nums ${undefinedMetric ? 'text-content-muted' : ''}`}
          style={{ fontSize: valueFontSz, color: undefinedMetric ? undefined : valueColor, WebkitTextStroke: '2px var(--color-border)', paintOrder: 'stroke fill' }}
        >
          {displayValue}
        </span>
      </div>
    </div>
  )
}

// ── Multi-gauge SVG overlay (zero tick, pivot, scale labels) ──────────────────

interface MultiOverlayProps {
  width?: number
  height?: number
  n: number
  showLabels: boolean
  labelFontSz: number
}

function MultiGaugeOverlay({ width = 0, height = 0, n, showLabels, labelFontSz }: MultiOverlayProps) {
  if (!width || !height || !n) return null

  const cx        = width * 0.5
  const cy        = height * CY_MULTI_NUM
  const refR      = Math.min(cx, cy)
  const outerEdge = refR * GAUGE_OUTER_MAX
  const innerEdge = refR * GAUGE_INNER_MIN

  return (
    <g style={{ pointerEvents: 'none' }}>
      {/* Zero gap spanning full ring stack */}
      <line x1={cx} y1={cy - outerEdge} x2={cx} y2={cy - innerEdge}
        stroke="var(--color-surface)" strokeWidth="3" />

      <circle cx={cx} cy={cy} r="4" fill="var(--color-content-muted)" />

      {showLabels && (
        <>
          <text x={cx - outerEdge} y={cy + 14} textAnchor="middle" fontSize={labelFontSz}
            fontFamily="var(--font-mono)" fill="var(--color-content-muted)"
            stroke="var(--color-border)" strokeWidth={2} paintOrder="stroke fill">-1</text>
          <text x={cx} y={cy - outerEdge - 4} textAnchor="middle" fontSize={labelFontSz}
            fontFamily="var(--font-mono)" fill="var(--color-content-muted)"
            stroke="var(--color-border)" strokeWidth={2} paintOrder="stroke fill">0</text>
          <text x={cx + outerEdge} y={cy + 14} textAnchor="middle" fontSize={labelFontSz}
            fontFamily="var(--font-mono)" fill="var(--color-content-muted)"
            stroke="var(--color-border)" strokeWidth={2} paintOrder="stroke fill">+1</text>
        </>
      )}
    </g>
  )
}

// ── MCCMultiGaugeSVG - concentric rings, one per model ────────────────────────

export function MCCMultiGaugeSVG({
  entries,
  sizeLevel,
  onModelClick,
}: {
  entries: MCCGaugeEntry[]
  sizeLevel: SizeLevel
  onModelClick?: (modelId: string) => void
}) {
  const n           = Math.min(entries.length, RING_COLORS.length)
  const showLabels  = sizeLevel !== 'sm'
  const labelFontSz = sizeLevel === 'lg' ? 12 : 10
  const uid         = useId().replace(/:/g, '-')

  const [hoveredRing, setHoveredRing] = useState<number | null>(null)
  const [mousePos, setMousePos]       = useState({ x: 0, y: 0 })

  return (
    <div
      className={`relative w-full h-full${onModelClick ? ' cursor-pointer' : ''}`}
      onMouseMove={(e) => setMousePos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setHoveredRing(null)}
      onClick={onModelClick && hoveredRing !== null
        ? (e) => { e.stopPropagation(); onModelClick(entries[hoveredRing].model_id) }
        : undefined}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          {/* Background tracks with arc labels (value left of zero, name right) */}
          {entries.slice(0, n).map((entry, i) => {
            const isHovered  = hoveredRing === i
            const [inn, out] = gaugeBounds(i, n)
            const innerPct   = ((isHovered ? inn - HOVER_GROW / 2 : inn) * 100).toFixed(1)
            const outerPct   = ((isHovered ? out + HOVER_GROW     : out) * 100).toFixed(1)
            return (
              <Pie key={`bg-${entry.model_id}`}
                data={[{ value: 1 }]} dataKey="value"
                cx="50%" cy={CY_MULTI}
                startAngle={GAUGE_START} endAngle={GAUGE_END}
                innerRadius={`${innerPct}%`} outerRadius={`${outerPct}%`}
                isAnimationActive={false} strokeWidth={0}
                label={makeGaugeRingLabel(entry.value, entry.model_name, i, uid, sizeLevel)}
                labelLine={false}
                style={isHovered ? { filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.35))' } : undefined}
                onMouseEnter={() => setHoveredRing(i)}
              >
                <Cell fill="var(--color-surface-inset)" />
              </Pie>
            )
          })}

          {/* Colored fill arcs */}
          {entries.slice(0, n).map((entry, i) => {
            const clamped    = Math.max(-1, Math.min(1, entry.value))
            if (Math.abs(clamped) <= 0.005) return null
            const isHovered  = hoveredRing === i
            const [inn, out] = gaugeBounds(i, n)
            const innerPct   = ((isHovered ? inn - HOVER_GROW / 2 : inn) * 100).toFixed(1)
            const outerPct   = ((isHovered ? out + HOVER_GROW     : out) * 100).toFixed(1)
            const [fStart, fEnd] = fillAngles(clamped)
            return (
              <Pie key={`fill-${entry.model_id}`}
                data={[{ value: 1 }]} dataKey="value"
                cx="50%" cy={CY_MULTI}
                startAngle={fStart} endAngle={fEnd}
                innerRadius={`${innerPct}%`} outerRadius={`${outerPct}%`}
                isAnimationActive={false} strokeWidth={0}
                onMouseEnter={() => setHoveredRing(i)}
              >
                <Cell fill={RING_COLORS[i]} fillOpacity={isHovered ? 1 : 0.8} />
              </Pie>
            )
          })}

          {/* Zero tick, pivot dot, scale labels */}
          <Customized
            component={MultiGaugeOverlay}
            n={n}
            showLabels={showLabels}
            labelFontSz={labelFontSz}
          />
        </PieChart>
      </ResponsiveContainer>

      {hoveredRing !== null && hoveredRing < entries.length && mousePos.x > 0 && (() => {
        const entry  = entries[hoveredRing]
        const color  = RING_COLORS[hoveredRing % RING_COLORS.length]
        const tipX   = Math.min(mousePos.x + 14, window.innerWidth - 180)
        const tipY   = Math.min(mousePos.y - 10, window.innerHeight - 70)
        return createPortal(
          <div style={{ position: 'fixed', left: tipX, top: tipY, zIndex: 9999 }} className="pointer-events-none">
            <ChartTooltip minWidth={150}>
              <div className="flex items-center gap-1.5 pb-0.5">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="text-content-secondary font-mono text-[10px] truncate">{entry.model_name}</span>
              </div>
              <ChartTooltipRow color={color} label="Value" value={entry.value.toFixed(4)} />
            </ChartTooltip>
          </div>,
          document.body
        )
      })()}
    </div>
  )
}

// ── MCCGauge - full metric card (test results / detail pages) ─────────────────

interface MCCGaugeProps extends CardHandleProps {
  metricKey: string
  value: number | null
  tip?: string
  entries?: ComparisonSeries[]
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
  onGaugeClick?: () => void
  onModelClick?: (modelId: string) => void
}

export default function MCCGauge({
  metricKey, value, tip, entries, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging, onGaugeClick, onModelClick,
}: MCCGaugeProps) {
  const meta    = getMetricMeta(metricKey)
  const nameSz  = sizeLevel === 'lg' ? 'text-base' : sizeLevel === 'md' ? 'text-sm' : 'text-xs'
  const isMulti = entries && entries.length > 0

  if (isMulti) {
    const mccEntries: MCCGaugeEntry[] = entries!.map((s, i) => ({
      rank:        i + 1,
      model_id:    s.id,
      model_hf_id: s.name,
      model_name:  s.name,
      value:       typeof s.metrics[metricKey] === 'number' ? s.metrics[metricKey] as number : 0,
    }))
    return (
      <CardWrapper index={index} isDragging={isDragging} attributes={attributes} listeners={listeners}>
        <div className="flex flex-col flex-1 min-h-0 gap-2">
          <span className={`${nameSz} font-medium text-content-secondary shrink-0`}>{meta.displayName}</span>
          <div className="flex-1 min-h-0">
            <MCCMultiGaugeSVG entries={mccEntries} sizeLevel={sizeLevel} onModelClick={onModelClick} />
          </div>
        </div>
        {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
      </CardWrapper>
    )
  }

  return (
    <CardWrapper
      index={index} isDragging={isDragging}
      tooltip={value == null ? `${meta.description} - not defined for this run` : meta.description}
      attributes={attributes} listeners={listeners}
    >
      <div className="flex flex-col flex-1 min-h-0 gap-2">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`${nameSz} font-medium text-content-secondary`}>{meta.displayName}</span>
          {tip && <InfoTip text={tip} size={12} />}
        </div>
        <div className="flex-1 min-h-0">
          <MCCGaugeSVG value={value} sizeLevel={sizeLevel} onGaugeClick={onGaugeClick} />
        </div>
      </div>
      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </CardWrapper>
  )
}
