import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  accent?: boolean
  warning?: boolean
  success?: boolean
  icon?: ReactNode
  onClick?: () => void
  title?: string
  disabled?: boolean
}

const BASE = 'text-xs px-2.5 py-1 rounded-full border flex items-center gap-1'

export default function Chip({ children, accent, warning, success, icon, onClick, title, disabled }: Props) {
  const interactive = onClick
    ? disabled
      ? 'cursor-not-allowed opacity-40'
      : 'cursor-pointer hover:opacity-75 transition-opacity'
    : ''
  const Tag = onClick ? 'button' : 'span'
  const handleClick = disabled ? undefined : onClick
  if (accent)  return <Tag className={`${BASE} bg-brand/10 text-accent border-brand/30 ${interactive}`} onClick={handleClick} title={title}>{icon}{children}</Tag>
  if (warning) return <Tag className={`${BASE} bg-status-warning/15 text-status-warning border-status-warning/30 ${interactive}`} onClick={handleClick} title={title}>{icon}{children}</Tag>
  if (success) return <Tag className={`${BASE} bg-status-success/15 text-status-success border-status-success/30 ${interactive}`} onClick={handleClick} title={title}>{icon}{children}</Tag>
  return <Tag className={`${BASE} bg-surface-inset text-content-tertiary border-border ${interactive}`} onClick={handleClick} title={title}>{icon}{children}</Tag>
}
