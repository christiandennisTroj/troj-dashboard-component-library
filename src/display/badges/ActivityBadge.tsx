interface Props {
  status: string
}

const CONFIG: Record<string, string> = {
  active:   'bg-status-success/15 text-status-success',
  inactive: 'bg-surface-inset text-content-muted',
  archived: 'bg-status-warning/15 text-status-warning',
}

export default function ActivityBadge({ status }: Props) {
  const cls = CONFIG[status] ?? 'bg-surface-inset text-content-muted'
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${cls}`}>
      {status}
    </span>
  )
}
