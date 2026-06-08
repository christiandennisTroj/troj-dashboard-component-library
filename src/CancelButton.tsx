import { XCircle } from 'lucide-react'
import IconButton from './IconButton'

interface Props {
  onClick: () => void
  disabled?: boolean
  title?: string
}

export default function CancelButton({ onClick, disabled, title = 'Cancel' }: Props) {
  return (
    <IconButton icon={XCircle} onClick={onClick} disabled={disabled} title={title} variant="danger" />
  )
}
