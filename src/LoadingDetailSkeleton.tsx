interface Props {
  statCols?: number
}

export default function LoadingDetailSkeleton({ statCols = 3 }: Props) {
  return (
    <div className="space-y-4">
      <div className="h-5 w-32 bg-surface-inset rounded animate-pulse" />
      <div className="h-20 bg-surface-inset rounded-2xl animate-pulse" />
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${statCols}, minmax(0, 1fr))` }}>
        {Array.from({ length: statCols }, (_, i) => (
          <div key={i} className="h-24 bg-surface-inset rounded-2xl animate-pulse" />
        ))}
      </div>
      <div className="h-32 bg-surface-inset rounded-2xl animate-pulse" />
    </div>
  )
}
