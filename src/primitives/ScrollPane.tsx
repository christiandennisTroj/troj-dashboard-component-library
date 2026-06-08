interface Props {
  children: React.ReactNode
  className?: string
}

export default function ScrollPane({ children, className = 'h-[65vh]' }: Props) {
  return (
    <div className={`overflow-y-auto rounded-xl border border-border bg-surface px-4 py-3 ${className}`}>
      {children}
    </div>
  )
}
