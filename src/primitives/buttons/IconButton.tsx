import type { LucideIcon } from 'lucide-react'

export type IconButtonVariant = 'default' | 'danger'

interface Props {
  icon: LucideIcon
  onClick: () => void
  title: string
  disabled?: boolean
  variant?: IconButtonVariant
  className?: string
}

const VARIANT_CLASS: Record<IconButtonVariant, string> = {
  default: 'text-content-muted hover:text-content hover:bg-surface-inset',
  danger:  'text-status-danger hover:bg-status-danger/10',
}

export default function IconButton({
  icon: Icon,
  onClick,
  title,
  disabled,
  variant = 'default',
  className = '',
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      className={`p-1 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${VARIANT_CLASS[variant]} ${className}`}
    >
      <Icon className="w-5 h-5" />
    </button>
  )
}
