import { Trash2 } from 'lucide-react'
import IconButton from './IconButton'

interface Props {
  onClick: () => void
  disabled?: boolean
  title?: string
}

export default function DeleteButton({ onClick, disabled, title = 'Delete' }: Props) {
  return (
    <IconButton icon={Trash2} onClick={onClick} disabled={disabled} title={title} variant="danger" />
  )
}
