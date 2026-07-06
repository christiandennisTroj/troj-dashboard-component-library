import { Check, X, Ban, Clock, Play, Loader2, Zap } from 'lucide-react'

interface Config {
  className: string
  icon: React.ReactNode
  label: string
}

const BADGE_CONFIG: Record<string, Config> = {
  completed: {
    className: 'bg-status-success/15 text-status-success border border-status-success/30',
    icon: <Check size={12} />,
    label: 'Completed',
  },
  pending: {
    className: 'bg-status-pending/15 text-status-pending border border-status-pending/30',
    icon: <Clock size={12} />,
    label: 'Pending',
  },
  running: {
    className: 'bg-status-running/15 text-status-running border border-status-running/30',
    icon: <Loader2 size={12} className="animate-spin" />,
    label: 'Running',
  },
  started: {
    className: 'bg-status-running/15 text-status-running border border-status-running/30',
    icon: <Play size={12} />,
    label: 'Started',
  },
  failed: {
    className: 'bg-status-danger/15 text-status-danger border border-status-danger/30',
    icon: <X size={12} />,
    label: 'Failed',
  },
  cancelled: {
    className: 'bg-status-danger/15 text-status-danger border border-status-danger/30',
    icon: <Ban size={12} />,
    label: 'Cancelled',
  },
  cached: {
    className: 'bg-status-info/15 text-status-info border border-status-info/30',
    icon: <Zap size={12} />,
    label: 'Cached',
  },
  // Classifier type approval statuses
  approved: {
    className: 'bg-status-success/15 text-status-success border border-status-success/30',
    icon: <Check size={12} />,
    label: 'Approved',
  },
  rejected: {
    className: 'bg-status-danger/15 text-status-danger border border-status-danger/30',
    icon: <X size={12} />,
    label: 'Rejected',
  },
  pending_review: {
    className: 'bg-status-warning/15 text-status-warning border border-status-warning/30',
    icon: <Clock size={12} />,
    label: 'Pending Review',
  },
  none: {
    className: 'bg-status-purple/15 text-status-purple border border-status-purple/30',
    icon: null,
    label: 'Built-in',
  },
  deleted: {
    className: 'bg-surface-inset text-content-tertiary border border-border',
    icon: <Ban size={12} />,
    label: 'Deleted',
  },
}

interface StatusBadgeProps {
  status: string
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config: Config = BADGE_CONFIG[status] ?? {
    className: 'bg-surface-inset text-content-muted border border-border',
    icon: null,
    label: status,
  }

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm whitespace-nowrap ${config.className}`}>
      {config.icon}
      {config.label}
    </span>
  )
}
