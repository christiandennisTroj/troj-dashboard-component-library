interface Props {
  checked: boolean
  onChange: () => void
}

export default function Toggle({ checked, onChange }: Props) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${checked ? 'bg-brand' : 'bg-border-strong'}`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform duration-200 ${checked ? 'translate-x-[19px]' : 'translate-x-[3px]'}`}
      />
    </button>
  )
}
