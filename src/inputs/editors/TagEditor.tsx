import { useState, useRef, KeyboardEvent } from 'react'
import { Tag, X, Check, Loader2 } from 'lucide-react'
import Button from '../../primitives/buttons/Button'
import EditButton from '../../primitives/buttons/EditButton'

interface Props {
  tags: string[]
  onSave: (tags: string[]) => Promise<boolean>
  saving: boolean
  /** Called instead of the app's toast notifications (e.g. react-hot-toast). Defaults to a no-op. */
  onNotify?: (type: 'success' | 'error' | 'warn', message: string) => void
}

const MAX_VISIBLE_TAGS = 8

export default function TagEditor({ tags, onSave, saving, onNotify }: Props) {
  const [editing, setEditing]   = useState(false)
  const [draft, setDraft]       = useState<string[]>([])
  const [input, setInput]       = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const startEdit = () => {
    setDraft([...tags])
    setInput('')
    setEditing(true)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const cancel = () => { setEditing(false); setInput('') }

  const removeTag = (tag: string) => setDraft(prev => prev.filter(t => t !== tag))

  const commitInput = () => {
    const val = input.trim().toLowerCase()
    if (val && !draft.includes(val)) setDraft(prev => [...prev, val])
    setInput('')
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commitInput() }
    else if (e.key === 'Backspace' && !input && draft.length > 0) setDraft(prev => prev.slice(0, -1))
  }

  const handleSave = async () => {
    const finalDraft = input.trim()
      ? [...new Set([...draft, input.trim().toLowerCase()])]
      : draft
    setInput('')
    const unchanged =
      finalDraft.length === tags.length &&
      [...finalDraft].sort().join() === [...tags].sort().join()
    if (unchanged) { onNotify?.('warn', 'No changes to save.'); setEditing(false); return }
    const ok = await onSave(finalDraft)
    if (ok) setEditing(false)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-content flex items-center gap-2">
          <Tag className="w-4 h-4 text-content-muted" /> Tags
        </h2>
        {!editing && <EditButton onClick={startEdit} />}
      </div>

      {editing ? (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5 p-2.5 rounded-lg border border-border-strong bg-surface-inset min-h-[42px]">
            {draft.map(tag => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-surface text-content-muted rounded-full border border-border"
              >
                {tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="text-content-muted hover:text-content transition-colors"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </span>
            ))}
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={commitInput}
              placeholder={draft.length === 0 ? 'Type a tag and press Enter…' : ''}
              className="flex-1 min-w-[140px] bg-transparent text-xs text-content placeholder:text-content-muted outline-none"
            />
          </div>
          <p className="text-xs text-content-muted">Enter or comma to add · Backspace to remove last</p>
          <div className="flex items-center gap-2">
            <Button onClick={handleSave} disabled={saving} className="h-7 px-3 text-xs py-0">
              {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
              Save
            </Button>
            <Button variant="ghost" onClick={cancel} disabled={saving} className="h-7 px-3 text-xs py-0">
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {tags.slice(0, MAX_VISIBLE_TAGS).map(tag => (
              <span key={tag} className="text-xs px-2.5 py-1 bg-surface-inset text-content-muted rounded-full border border-border">
                {tag}
              </span>
            ))}
            {tags.length > MAX_VISIBLE_TAGS && (
              <span
                title={tags.slice(MAX_VISIBLE_TAGS).join(', ')}
                className="text-xs px-2.5 py-1 bg-surface-inset text-content-secondary rounded-full border border-border cursor-default"
              >
                +{tags.length - MAX_VISIBLE_TAGS}
              </span>
            )}
          </div>
        ) : (
          <p className="text-sm text-content-muted">No available metadata.</p>
        )
      )}
    </div>
  )
}
