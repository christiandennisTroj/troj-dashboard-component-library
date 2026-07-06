import { useState } from 'react'
import type { SizeLevel } from '../config/metricSizes'
import { CardWrapper, ResizeGrip, type CardHandleProps } from '../card/MetricCard'
import InfoTip from '../../display/tooltips/InfoTip'

// ── Local types (kept in sync with the dashboard's shared types, but declared
// locally so this library stays free of app-only type imports) ────────────────
export type CmQuality = 'exact' | 'estimated' | 'unavailable'

export interface ComparisonSeries {
  id: string
  name: string
  metrics: Record<string, number | number[] | null>
  cmQuality?: CmQuality
}

const PALETTE = [
  'var(--color-status-success)',
  'var(--color-status-info)',
  'var(--color-status-warning)',
  'var(--color-status-purple)',
  'var(--color-status-orange)',
]

interface CellDef {
  label:      string
  axisLabel:  string
  getVal:     (metrics: Record<string, number | number[] | null>) => number
  isError:    boolean
}

const CELLS: CellDef[] = [
  { label: 'Correct ✓',   axisLabel: 'Actually Positive · Predicted Positive', getVal: m => Number(m['tp'] ?? 0), isError: false },
  { label: 'Missed',      axisLabel: 'Actually Positive · Predicted Negative', getVal: m => Number(m['fn'] ?? 0), isError: true  },
  { label: 'False alarm', axisLabel: 'Actually Negative · Predicted Positive', getVal: m => Number(m['fp'] ?? 0), isError: true  },
  { label: 'Correct ✓',   axisLabel: 'Actually Negative · Predicted Negative', getVal: m => Number(m['tn'] ?? 0), isError: false },
]

const AGGREGATED_TIP = 'Counts are summed across all results. Rate metrics (precision, recall, F1, etc.) are separately averaged weighted by dataset size, so they may not match values re-derived from these counts.'

interface MetricConfusionMatrixProps extends CardHandleProps {
  tp: number
  tn: number
  fp: number
  fn: number
  quality?: CmQuality
  entries?: ComparisonSeries[]
  index: number
  sizeLevel: SizeLevel
  showResize: boolean
  loading?: boolean
  aggregated?: boolean
  onCycleSize: () => void
  onResizeDrag: (dir: 'grow' | 'shrink') => void
  onModelClick?: (modelId: string) => void
}

const ESTIMATED_TIP = 'Counts estimated from recall, precision, and false positive rate — stored counts are unavailable. Re-run evals to get exact values.'
const UNAVAILABLE_MSG = 'Could not compute confusion matrix — rate metrics are missing or degenerate. Re-run evals to generate counts.'


export default function MetricConfusionMatrix({
  tp, tn, fp, fn, quality, entries, index, sizeLevel, showResize, loading = false, aggregated = false,
  onCycleSize, onResizeDrag, attributes, listeners, isDragging, onModelClick,
}: MetricConfusionMatrixProps) {
  const isMulti = entries && entries.length > 0

  const [hoveredCell, setHoveredCell] = useState<number | null>(null)
  const [mousePos, setMousePos]       = useState<{ x: number; y: number }>({ x: 0, y: 0 })

  if (isMulti) {
    // ── Multi-series mode (bar chart per cell) ─────────────────────────────────
    const barH      = sizeLevel === 'lg' ? 'h-7'   : sizeLevel === 'md' ? 'h-3'   : 'h-1.5'
    const barGap    = sizeLevel === 'lg' ? 'gap-2' : sizeLevel === 'md' ? 'gap-1' : 'gap-0.5'
    const labelSz   = sizeLevel === 'lg' ? 'text-sm' : sizeLevel === 'md' ? 'text-xs' : 'text-[11px]'
    const innerFont = sizeLevel === 'lg' ? 13 : 10
    const showInner = sizeLevel === 'lg'
    const showHover = sizeLevel !== 'lg'

    const allZero = !entries!.some(s => CELLS.some(c => c.getVal(s.metrics) > 0))
    const hasEstimated = quality === 'estimated'

    return (
      <CardWrapper index={index} isDragging={isDragging} attributes={attributes} listeners={listeners}>
        {hasEstimated && !allZero && (
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] text-content-muted uppercase tracking-wide font-semibold">Estimated</span>
            <InfoTip text={ESTIMATED_TIP} size={12} />
          </div>
        )}
        {entries!.length === 0 || allZero ? (
          <div className="flex-1 flex items-center justify-center px-4 text-center">
            <span className="text-sm text-content-muted">
              {quality === 'unavailable'
                ? UNAVAILABLE_MSG
                : 'No count data — re-run evals to generate confusion matrix.'}
            </span>
          </div>
        ) : (
          <div className="flex-1 grid grid-cols-2 gap-2 min-h-0">
            {CELLS.map((cell, ci) => {
              const borderColor = cell.isError ? 'border-status-danger'           : 'border-status-success'
              const bgColor     = cell.isError
                ? 'bg-status-danger/8 hover:bg-status-danger/18'
                : 'bg-status-success/8 hover:bg-status-success/18'

              const maxCount = Math.max(...entries!.map(s => cell.getVal(s.metrics)), 1)

              return (
                <div
                  key={ci}
                  className={`border-l-2 ${borderColor} ${bgColor} p-1.5 flex flex-col gap-1 min-w-0 transition-colors`}
                  onMouseEnter={() => setHoveredCell(ci)}
                  onMouseLeave={() => setHoveredCell(null)}
                  onMouseMove={e => setMousePos({ x: e.clientX, y: e.clientY })}
                >
                  <div className="flex flex-col leading-none">
                    <p className={`${labelSz} font-bold text-content truncate`}>{cell.label}</p>
                    {sizeLevel !== 'sm' && (
                      <p className="text-[11px] text-content-secondary truncate">{cell.axisLabel}</p>
                    )}
                  </div>

                  <div className={`flex flex-col ${barGap} flex-1 justify-center`}>
                    {entries!.map((s, i) => {
                      const count  = cell.getVal(s.metrics)
                      const barPct = `${((count / maxCount) * 100).toFixed(1)}%`
                      const color  = PALETTE[i % PALETTE.length]
                      return (
                        <div
                          key={s.id}
                          className={`relative w-full ${barH} bg-surface-inset rounded-sm overflow-hidden${onModelClick ? ' cursor-pointer hover:brightness-110 transition-all' : ''}`}
                          onClick={onModelClick ? (ev) => { ev.stopPropagation(); onModelClick(s.id) } : undefined}
                        >
                          <div
                            className="absolute left-0 top-0 h-full rounded-sm transition-all duration-300"
                            style={{ width: barPct, background: color }}
                          />
                          {showInner && (<>
                            <span
                              className="absolute inset-0 flex items-center pl-1.5 font-mono tabular-nums font-bold whitespace-nowrap"
                              style={{ fontSize: innerFont, color: 'var(--color-content)', clipPath: `inset(0 calc(100% - ${barPct}) 0 0)`, filter: 'drop-shadow(1px 0 0 var(--color-border)) drop-shadow(-1px 0 0 var(--color-border)) drop-shadow(0 1px 0 var(--color-border)) drop-shadow(0 -1px 0 var(--color-border))' }}
                            >
                              {`${count.toLocaleString()} - ${s.name}`}
                            </span>
                            <span
                              className="absolute inset-0 flex items-center pl-1.5 font-mono tabular-nums font-bold whitespace-nowrap"
                              style={{ fontSize: innerFont, color: 'var(--color-content)', clipPath: `inset(0 0 0 ${barPct})`, filter: 'drop-shadow(1px 0 0 var(--color-border)) drop-shadow(-1px 0 0 var(--color-border)) drop-shadow(0 1px 0 var(--color-border)) drop-shadow(0 -1px 0 var(--color-border))' }}
                            >
                              {`${count.toLocaleString()} - ${s.name}`}
                            </span>
                          </>)}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {showHover && hoveredCell !== null && (() => {
          const cell = CELLS[hoveredCell]
          const tipX = Math.min(mousePos.x + 14, window.innerWidth  - 195)
          const tipY = Math.min(mousePos.y + 14, window.innerHeight - 160)
          return (
            <div
              style={{ position: 'fixed', left: tipX, top: tipY, zIndex: 50 }}
              className="bg-surface-elevated border border-border rounded-lg shadow-xl p-2.5 min-w-[170px] pointer-events-none"
            >
              <p className="text-[9px] font-semibold text-content-secondary uppercase tracking-wide mb-0.5">{cell.label}</p>
              <p className="text-[11px] text-content-secondary mb-2">{cell.axisLabel}</p>
              <div className="flex flex-col gap-1">
                {entries!.map((s, i) => {
                  const count = cell.getVal(s.metrics)
                  const color = PALETTE[i % PALETTE.length]
                  return (
                    <div key={s.id} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                        <span className="text-xs text-content-secondary truncate">{s.name}</span>
                      </div>
                      <span className="text-xs font-mono tabular-nums font-semibold shrink-0" style={{ color }}>
                        {count.toLocaleString()}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })()}

        {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
      </CardWrapper>
    )
  }

  // ── Single-series mode (2×2 grid) ─────────────────────────────────────────
  const valSz    = sizeLevel === 'lg' ? 'text-4xl' : sizeLevel === 'md' ? 'text-2xl' : 'text-base'
  const cellPad  = sizeLevel === 'lg' ? 'p-4'      : sizeLevel === 'md' ? 'p-2.5'    : 'p-1.5'
  const labelSz  = sizeLevel === 'lg' ? 'text-sm' : sizeLevel === 'md' ? 'text-xs' : 'text-[11px]'
  const axisFont = sizeLevel === 'sm' ? 'text-[10px]' : 'text-xs'
  const predPos  = sizeLevel === 'sm' ? 'Pred. Positive'  : 'Predicted Positive'
  const predNeg  = sizeLevel === 'sm' ? 'Pred. Negative'  : 'Predicted Negative'

  return (
    <CardWrapper index={index} isDragging={isDragging} attributes={attributes} listeners={listeners}>
      {(aggregated || quality === 'estimated') && (
        <div className="flex items-center justify-between shrink-0">
          <span className="text-xs font-semibold text-content-secondary uppercase tracking-wide">
            {quality === 'estimated' ? 'Estimated' : 'Confusion Matrix'}
          </span>
          <InfoTip text={quality === 'estimated' ? ESTIMATED_TIP : AGGREGATED_TIP} />
        </div>
      )}
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <span className="text-sm text-content-secondary">Loading…</span>
        </div>
      ) : quality === 'unavailable' ? (
        <div className="flex-1 flex items-center justify-center px-4 text-center">
          <span className="text-sm text-content-muted">{UNAVAILABLE_MSG}</span>
        </div>
      ) : (
        <div className="flex flex-col justify-center flex-1 gap-1">
          <div className="grid gap-x-1 gap-y-1" style={{ gridTemplateColumns: 'auto 1fr 1fr' }}>
            <div />
            <div className={`${axisFont} font-semibold text-content-secondary text-center pb-0.5`}>{predPos}</div>
            <div className={`${axisFont} font-semibold text-content-secondary text-center pb-0.5`}>{predNeg}</div>

            <div className={`${axisFont} font-semibold text-content-secondary flex items-center justify-end pr-1`}>Actually Positive</div>
            <div title={`True Positive: ${tp.toLocaleString()} - model predicted positive and was correct`} className={`group border-l-2 border-status-success bg-status-success/8 hover:bg-status-success/15 transition-colors ${cellPad} cursor-default`}>
              <p className={`${labelSz} font-bold text-status-success mb-1`}>Correct ✓</p>
              <p className={`font-mono font-bold ${valSz} text-status-success tabular-nums transition-transform group-hover:scale-105 origin-left`} style={{ filter: 'drop-shadow(1px 0 0 var(--color-border)) drop-shadow(-1px 0 0 var(--color-border)) drop-shadow(0 1px 0 var(--color-border)) drop-shadow(0 -1px 0 var(--color-border))' }}>{tp.toLocaleString()}</p>
            </div>
            <div title={`False Negative: ${fn.toLocaleString()} - model predicted negative but was actually positive`} className={`group border-l-2 border-status-danger bg-status-danger/8 hover:bg-status-danger/15 transition-colors ${cellPad} cursor-default`}>
              <p className={`${labelSz} font-bold text-status-danger mb-1`}>Missed</p>
              <p className={`font-mono font-bold ${valSz} text-status-danger tabular-nums transition-transform group-hover:scale-105 origin-left`} style={{ filter: 'drop-shadow(1px 0 0 var(--color-border)) drop-shadow(-1px 0 0 var(--color-border)) drop-shadow(0 1px 0 var(--color-border)) drop-shadow(0 -1px 0 var(--color-border))' }}>{fn.toLocaleString()}</p>
            </div>

            <div className={`${axisFont} font-semibold text-content-secondary flex items-center justify-end pr-1`}>Actually Negative</div>
            <div title={`False Positive: ${fp.toLocaleString()} - model predicted positive but was actually negative`} className={`group border-l-2 border-status-danger bg-status-danger/8 hover:bg-status-danger/15 transition-colors ${cellPad} cursor-default`}>
              <p className={`${labelSz} font-bold text-status-danger mb-1`}>False alarm</p>
              <p className={`font-mono font-bold ${valSz} text-status-danger tabular-nums transition-transform group-hover:scale-105 origin-left`} style={{ filter: 'drop-shadow(1px 0 0 var(--color-border)) drop-shadow(-1px 0 0 var(--color-border)) drop-shadow(0 1px 0 var(--color-border)) drop-shadow(0 -1px 0 var(--color-border))' }}>{fp.toLocaleString()}</p>
            </div>
            <div title={`True Negative: ${tn.toLocaleString()} - model predicted negative and was correct`} className={`group border-l-2 border-status-success bg-status-success/8 hover:bg-status-success/15 transition-colors ${cellPad} cursor-default`}>
              <p className={`${labelSz} font-bold text-status-success mb-1`}>Correct ✓</p>
              <p className={`font-mono font-bold ${valSz} text-status-success tabular-nums transition-transform group-hover:scale-105 origin-left`} style={{ filter: 'drop-shadow(1px 0 0 var(--color-border)) drop-shadow(-1px 0 0 var(--color-border)) drop-shadow(0 1px 0 var(--color-border)) drop-shadow(0 -1px 0 var(--color-border))' }}>{tn.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
      {showResize && <ResizeGrip onCycleSize={onCycleSize} onResizeDrag={onResizeDrag} sizeLevel={sizeLevel} />}
    </CardWrapper>
  )
}
