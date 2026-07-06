import { Link } from 'react-router-dom'

interface Props {
  id: string
  label: string
  type: 'model' | 'dataset'
  className?: string
}

export default function ResourcePill({ id, label, type, className }: Props) {
  const colorClass = type === 'model'
    ? 'border-status-success/40 bg-status-success/10 text-status-success hover:bg-status-success/40 hover:border-status-success'
    : 'border-status-info/40 bg-status-info/10 text-status-info hover:bg-status-info/40 hover:border-status-info'

  return (
    <Link
      to={type === 'model' ? `/models/${id}` : `/datasets/${id}`}
      onClick={e => e.stopPropagation()}
      className={`inline-flex max-w-full overflow-hidden items-center rounded-full border px-2 py-0.5 text-xs font-medium cursor-pointer transition-colors ${colorClass} ${className ?? ''}`}
    >
      <span className="truncate">{label}</span>
    </Link>
  )
}
