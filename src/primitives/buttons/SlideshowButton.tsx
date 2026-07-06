import type { ReactNode } from 'react'
import { MonitorPlay } from 'lucide-react'

interface Props {
  isActive?: boolean
  disabled?: boolean
  onClick: () => void
  size?: number
  className?: string
  title?: string
  icon?: ReactNode
}

export default function SlideshowButton({
  isActive,
  disabled,
  onClick,
  size = 15,
  className = '',
  title = 'Start slideshow',
  icon,
}: Props) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={[
        'flex items-center justify-center w-7 h-7 rounded-md',
        isActive
          ? 'text-accent bg-accent/10'
          : 'text-content-muted hover:text-accent hover:bg-accent/10',
        'transition-colors duration-150',
        disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
        className,
      ].join(' ')}
    >
      {icon ?? <MonitorPlay size={size} />}
    </button>
  )
}
