import { useState, useRef, useLayoutEffect, CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Info } from 'lucide-react'

type Placement = 'top' | 'bottom' | 'left' | 'right'

interface Props {
  text: string
  size?: number
}

const GAP          = 10
const EDGE_PADDING = 8
const ARROW_HALF   = 6

const ARROW_BASE: Record<Placement, string> = {
  top:    'absolute w-3 h-3 rotate-45 border-r border-b border-border bg-surface-raised',
  bottom: 'absolute w-3 h-3 rotate-45 border-l border-t border-border bg-surface-raised',
  right:  'absolute w-3 h-3 rotate-45 border-l border-b border-border bg-surface-raised',
  left:   'absolute w-3 h-3 rotate-45 border-t border-r border-border bg-surface-raised',
}

const HIDDEN: CSSProperties = { position: 'fixed', visibility: 'hidden', top: -9999, left: -9999 }

export default function InfoTip({ text, size = 13 }: Props) {
  const [open, setOpen]             = useState(false)
  const [placement, setPlacement]   = useState<Placement>('top')
  const [tipStyle, setTipStyle]     = useState<CSSProperties>(HIDDEN)
  const [arrowStyle, setArrowStyle] = useState<CSSProperties>({})
  const containerRef                = useRef<HTMLDivElement>(null)
  const tooltipRef                  = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!open || !containerRef.current || !tooltipRef.current) return

    const c   = containerRef.current.getBoundingClientRect()
    const tip = tooltipRef.current.getBoundingClientRect()
    const vw  = window.innerWidth
    const vh  = window.innerHeight

    const space: Record<Placement, number> = {
      top:    c.top - GAP,
      bottom: vh - c.bottom - GAP,
      right:  vw - c.right - GAP,
      left:   c.left - GAP,
    }
    const needed: Record<Placement, number> = {
      top: tip.height, bottom: tip.height,
      right: tip.width, left: tip.width,
    }

    const order: Placement[] = ['top', 'bottom', 'right', 'left']
    const fits = order.find(p => space[p] >= needed[p])
    const best = fits ?? order.reduce((a, b) => space[a] >= space[b] ? a : b)

    setPlacement(best)

    const pos: CSSProperties = { position: 'fixed' }
    const arrow: CSSProperties = {}

    if (best === 'top' || best === 'bottom') {
      pos.top = best === 'top' ? c.top - tip.height - GAP : c.bottom + GAP

      const ideal   = c.left + c.width / 2 - tip.width / 2
      const posLeft = Math.max(EDGE_PADDING, Math.min(vw - EDGE_PADDING - tip.width, ideal))
      pos.left = posLeft

      const center = Math.max(ARROW_HALF + 2, Math.min(tip.width - ARROW_HALF - 2, c.left + c.width / 2 - posLeft))
      arrow.left = center - ARROW_HALF
      arrow[best === 'top' ? 'bottom' : 'top'] = -ARROW_HALF
    } else {
      pos.left = best === 'right' ? c.right + GAP : c.left - tip.width - GAP

      const ideal  = c.top + c.height / 2 - tip.height / 2
      const posTop = Math.max(EDGE_PADDING, Math.min(vh - EDGE_PADDING - tip.height, ideal))
      pos.top = posTop

      const center = Math.max(ARROW_HALF + 2, Math.min(tip.height - ARROW_HALF - 2, c.top + c.height / 2 - posTop))
      arrow.top = center - ARROW_HALF
      arrow[best === 'right' ? 'left' : 'right'] = -ARROW_HALF
    }

    setTipStyle({ ...pos, visibility: 'visible' })
    setArrowStyle(arrow)
  }, [open])

  const handleMouseEnter = () => { setTipStyle(HIDDEN); setOpen(true) }
  const handleMouseLeave = () => { setOpen(false); setTipStyle(HIDDEN) }

  return (
    <div
      ref={containerRef}
      className="relative inline-flex"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        className={`transition-colors ${open ? 'text-accent' : 'text-content-muted hover:text-content-secondary'}`}
        aria-label="More information"
      >
        <Info size={size} />
      </button>

      {open && createPortal(
        <div
          ref={tooltipRef}
          style={tipStyle}
          className="z-[9999] w-64 rounded-lg border border-border bg-surface-raised shadow-lg p-3"
        >
          <div className={ARROW_BASE[placement]} style={arrowStyle} />
          <p className="text-xs text-content-secondary leading-relaxed relative whitespace-pre-line">{text}</p>
        </div>,
        document.body
      )}
    </div>
  )
}
