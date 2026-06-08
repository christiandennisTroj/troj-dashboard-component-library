import { Pencil } from 'lucide-react'
import IconButton from './IconButton'

interface Props {
  onClick: () => void
}

export default function EditButton({ onClick }: Props) {
  return <IconButton icon={Pencil} onClick={onClick} title="Edit" />
}
