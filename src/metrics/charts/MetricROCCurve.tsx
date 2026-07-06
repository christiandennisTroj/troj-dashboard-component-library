import { useMemo, useState } from 'react'
import { ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, Tooltip } from 'recharts'
import { getMetricQuality, QUALITY_TOKENS, SERIES_COLORS } from '../config/metricConfig'
import type { SizeLevel } from '../config/metricSizes'
import { CardWrapper, ResizeGrip, type CardHandleProps } from '../card/MetricCard'

// ── Local comparison-series shape (kept in sync with the dashboard's shared type,
// but declared locally so this library stays free of app-only type imports) ────
export interface ComparisonSeries {
  id: string
  name: string
  metrics: Record<string, number | number[] | null>
  cmQuality?: 'exact' | 'estimated' | 'unavailable'
}

interface MetricROCCurveProps extends CardHandleProps {
  value: number | null
  fpr?: number[]
  tpr?: number[]
  entries?: ComparisonSeries[]
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
  onMultiModelClick?: (modelIds: string[]) => void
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

const FPR_GRID = Array.from({ length: 21 }, (_, i) => i / 20)

function lerpTPR(fprArr: number[], tprArr: number[], target: number): number {
  for (let i = 0; i < fprArr.length - 1; i++) {
    if (fprArr[i] <= target && fprArr[i + 1] >= target) {
      const span = fprArr[i + 1] - fprArr[i]
      if (span === 0) return tprArr[i]
      return tprArr[i] + ((target - fprArr[i]) / span) * (tprArr[i + 1] - tprArr[i])
    }
  }
  return target <= fprArr[0] ? tprArr[0] : tprArr[tprArr.length - 1]
}

export default function MetricROCCurve({
  value, fpr, tpr, entries, index, sizeLevel, showResize,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging, onMultiModelClick,
}: MetricROCCurveProps) {
  const isMulti = entries && entries.length > 0

  const [hovered, setHovered] = useState(false)

  // Multi-series chart data (interpolated onto shared FPR grid)
  const multiData = useMemo(() => {
    if (!isMulti) return []
    return FPR_GRID.map(f => {
      const row: Record<string, number> = { fpr: f, diagonal: f }
      for (const s of entries!) {
        const auc = s.metrics?.['auc_roc']
        if (typeof auc !== 'number') continue
        const sFpr = s.metrics?.['roc_fpr']
        const sTpr = s.metrics?.['roc_tpr']
        if (Array.isArray(sFpr) && Array.isArray(sTpr) && sFpr.length > 1) {
          row[s.id] = lerpTPR(sFpr as number[], sTpr as number[], f)
        } else {
          const synth = buildROCData(auc)
          row[s.id] = lerpTPR(synth.map(p => p.fpr), synth.map(p => p.tpr), f)
        }
      }
      return row
    })
  }, [entries, isMulti])

  // Single-series setup
  const undefinedMetric = !isMulti && value == null
  const tokens = !isMulti
    ? QUALITY_TOKENS[undefinedMetric ? 'warning' : getMetricQuality(value!, 'higher')]
    : QUALITY_TOKENS.success
  const singleData = !isMulti
    ? ((fpr && tpr && fpr.length === tpr.length)
        ? fpr.map((f, i) => ({ fpr: f, tpr: tpr[i], diagonal: f }))
        : undefinedMetric ? [] : buildROCData(value!))
    : []
  const aucSz = sizeLevel === 'lg' ? 'text-5xl' : sizeLevel === 'md' ? 'text-3xl' : 'text-lg'

  const allModelIds = isMulti ? entries!.map(s => s.id) : []
  const canClick    = isMulti && !!onMultiModelClick && allModelIds.length > 0

  return (
    <CardWrapper
      index={index} isDragging={isDragging} attributes={attributes} listeners={listeners}
      onClick={canClick ? () => onMultiModelClick!(allModelIds) : undefined}
    >
      {isMulti ? (
        /* ── Multi-series mode ── */
        <div
          className={`flex flex-1 min-h-0${canClick ? ' cursor-pointer' : ''}`}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <div className="flex items-center justify-center shrink-0" style={{ width: 16 }}>
            <span className="text-content-muted" style={{ fontSize: 9, transform: 'rotate(-90deg)', whiteSpace: 'nowrap' }}>
              True Positive Rate
            </span>
          </div>
          <div className="flex-1 min-w-0 relative">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={multiData}
                margin={{ top: 4, right: 8, bottom: 28, left: 0 }}
              >
                <XAxis
                  dataKey="fpr"
                  type="number"
                  domain={[0, 1]}
                  ticks={[0, 0.5, 1]}
                  tick={{ fill: 'var(--color-content-muted)', fontSize: 9 }}
                  axisLine={{ stroke: 'var(--color-border)' }}
                  tickLine={false}
                  label={{ value: 'False Positive Rate', position: 'insideBottom', offset: -10, style: { fill: 'var(--color-content-muted)', fontSize: 9 } }}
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
                <Tooltip content={() => null} />
                <Line dataKey="diagonal" dot={false} strokeDasharray="4 3" stroke="var(--color-content-muted)" strokeWidth={0.8} isAnimationActive={false} />
                {entries!.map((s, i) => (
                  <Line key={s.id} dataKey={s.id} dot={false} stroke={SERIES_COLORS[i % SERIES_COLORS.length]} strokeWidth={hovered ? 2 : 1.5} isAnimationActive={false} />
                ))}
              </ComposedChart>
            </ResponsiveContainer>

            {/* Inline legend */}
            <div className="absolute right-2 flex flex-col gap-1 bg-surface-raised/80 rounded p-2" style={{ bottom: 68 }}>
              {entries!.map((s, i) => {
                const auc = s.metrics?.['auc_roc']
                return (
                  <div key={s.id} className="flex items-center gap-2">
                    <div className="w-4 shrink-0" style={{ height: 2.5, backgroundColor: SERIES_COLORS[i % SERIES_COLORS.length] }} />
                    <span className="text-[12px] text-content-secondary max-w-[120px] truncate">{s.name}</span>
                    {typeof auc === 'number' && (
                      <span className="text-[12px] font-mono tabular-nums text-content-muted">{auc.toFixed(3)}</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      ) : (
        /* ── Single-series mode ── */
        <div className="flex flex-col gap-2 flex-1 min-h-0">
          <div className="flex-1 min-h-0 flex">
            <div className="flex items-center justify-center" style={{ width: 16 }}>
              <span className="text-content-muted" style={{ fontSize: 9, transform: 'rotate(-90deg)', whiteSpace: 'nowrap' }}>
                True Positive Rate
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={singleData}
                  margin={{ top: 4, right: 8, bottom: 28, left: 0 }}
                >
                  <XAxis
                    dataKey="fpr"
                    type="number"
                    domain={[0, 1]}
                    ticks={[0, 0.5, 1]}
                    tick={{ fill: 'var(--color-content-muted)', fontSize: 9 }}
                    axisLine={{ stroke: 'var(--color-border)' }}
                    tickLine={false}
                    label={{ value: 'False Positive Rate', position: 'insideBottom', offset: -10, style: { fill: 'var(--color-content-muted)', fontSize: 9 } }}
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
                  <Tooltip content={() => null} />
                  <Line dataKey="diagonal" dot={false} strokeDasharray="4 3" stroke="var(--color-content-muted)" strokeWidth={0.8} isAnimationActive={false} />
                  <Area dataKey="tpr" stroke={tokens.stroke} strokeWidth={1.5} fill={tokens.stroke} fillOpacity={0.08} dot={false} isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="flex items-baseline gap-2 px-1">
            <span className="text-sm text-content-muted">AUC =</span>
            <span className={`font-mono font-bold tabular-nums ${aucSz} ${undefinedMetric ? 'text-content-muted' : tokens.text}`}>
              {undefinedMetric ? 'N/A' : value!.toFixed(4)}
            </span>
          </div>
        </div>
      )}

      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </CardWrapper>
  )
}
