const DEFAULT_OPTIONS = [5, 10, 20, 50]

interface Props {
  pageSize: number
  onChange: (size: number) => void
  options?: number[]
}

export default function PageSizeSelector({ pageSize, onChange, options = DEFAULT_OPTIONS }: Props) {
  return (
    <select
      value={pageSize}
      onChange={(e) => onChange(Number(e.target.value))}
      className="bg-surface border border-border-strong text-content-muted text-sm rounded-lg px-2 py-1 cursor-pointer focus:outline-none focus:border-border-strong transition-colors shadow-sm"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>{opt} per page</option>
      ))}
    </select>
  )
}
