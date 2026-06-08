export default function LoadingGrid() {
  return (
    <div className="flex flex-col gap-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-16 bg-surface-inset border border-border rounded-xl animate-pulse" />
      ))}
    </div>
  )
}
