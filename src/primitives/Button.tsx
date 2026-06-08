import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent' | 'success' | 'info'
  size?: 'sm' | 'md'
  children: ReactNode
}

const VARIANT_CLASSES = {
  primary:   'bg-brand text-white font-semibold hover:opacity-90 disabled:opacity-40',
  secondary: 'bg-surface-inset border border-border text-content-secondary font-medium hover:bg-surface-raised disabled:opacity-40',
  ghost:     'text-content-secondary font-medium hover:text-content hover:bg-surface-inset disabled:opacity-40',
  danger:    'border border-status-danger/50 text-status-danger font-medium hover:bg-status-danger/10 disabled:opacity-40',
  accent:    'bg-accent/10 text-accent border border-accent/30 font-medium hover:bg-accent/20 disabled:opacity-40',
  success:   'bg-status-success/10 text-status-success border border-status-success/30 font-medium hover:bg-status-success/20 disabled:opacity-40',
  info:      'bg-status-info/10 text-status-info border border-status-info/30 font-medium hover:bg-status-info/20 disabled:opacity-40',
}

const SIZE_CLASSES = {
  sm: 'h-8 px-4 rounded-md',
  md: 'py-2 px-4 rounded-lg',
}

export default function Button({ variant = 'primary', size = 'md', className = '', children, ...props }: Props) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 text-sm transition-colors cursor-pointer disabled:cursor-not-allowed ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </button>
  )
}
