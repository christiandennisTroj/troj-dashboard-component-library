interface EmptyStateProps {
  label: string
}

export default function EmptyState({ label }: EmptyStateProps) {
  return (
    <div className="p-8 bg-surface border border-dashed border-border rounded-xl text-center text-content-muted">
      {label}
    </div>
  )
}
