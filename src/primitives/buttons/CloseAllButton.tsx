interface Props {
  disabled?: boolean
  onClick: () => void
}

export default function CloseAllButton({ disabled = false, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-1 h-8 px-2.5 rounded-md border border-border-strong bg-surface text-xs text-content-secondary hover:bg-surface-raised disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
    >
      Close All
    </button>
  )
}
