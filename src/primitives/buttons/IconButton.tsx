import type { LucideIcon } from 'lucide-react'

export type IconButtonVariant = 'default' | 'danger'

interface Props {
  icon: LucideIcon
  onClick: () => void
  title: string
  disabled?: boolean
  variant?: IconButtonVariant
  size?: 'sm' | 'md'
  className?: string
}

const VARIANT_CLASS: Record<IconButtonVariant, string> = {
  default: 'text-content-muted hover:text-content hover:bg-surface-inset',
  danger:  'text-status-danger hover:bg-status-danger/10',
}

const SIZE_CLASS = {
  md: { button: 'px-2 py-1', icon: 'w-5 h-5' },
  sm: { button: 'px-1 py-0.5', icon: 'w-4 h-4' },
}

export default function IconButton({
  icon: Icon,
  onClick,
  title,
  disabled,
  variant = 'default',
  size = 'md',
  className = '',
}: Props) {
  const { button, icon } = SIZE_CLASS[size]
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      className={`${button} rounded transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${VARIANT_CLASS[variant]} ${className}`}
    >
      <Icon className={icon} />
    </button>
  )
}
