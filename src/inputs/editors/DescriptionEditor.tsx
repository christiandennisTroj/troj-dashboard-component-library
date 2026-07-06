import { useState, useRef, useEffect } from 'react'
import { FileText, Check, Loader2 } from 'lucide-react'
import Button from '../../primitives/buttons/Button'
import EditButton from '../../primitives/buttons/EditButton'

interface Props {
  description?: string
  onSave: (description: string) => Promise<boolean>
  saving: boolean
  /** Called instead of the app's toast notifications (e.g. react-hot-toast). Defaults to a no-op. */
  onNotify?: (type: 'success' | 'error' | 'warn', message: string) => void
}

export default function DescriptionEditor({ description, onSave, saving, onNotify }: Props) {
  const [editing, setEditing]     = useState(false)
  const [draft, setDraft]         = useState('')
  const [expanded, setExpanded]   = useState(false)
  const [overflows, setOverflows] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const wrapRef     = useRef<HTMLDivElement>(null)

  useEffect(() => { setExpanded(false) }, [description])

  useEffect(() => {
    if (expanded) return
    const el = wrapRef.current
    if (!el) return
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 2)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [description, expanded])

  const startEdit = () => {
    setDraft(description ?? '')
    setEditing(true)
    setTimeout(() => textareaRef.current?.focus(), 50)
  }

  const cancel = () => setEditing(false)

  const handleSave = async () => {
    if (draft.trim() === (description ?? '').trim()) { onNotify?.('warn', 'No changes to save.'); setEditing(false); return }
    const ok = await onSave(draft.trim())
    if (ok) setEditing(false)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-content flex items-center gap-2">
          <FileText className="w-4 h-4 text-content-muted" /> Description
        </h2>
        {!editing && (
          <EditButton onClick={startEdit} />
        )}
      </div>

      {editing ? (
        <div className="space-y-2">
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            rows={6}
            className="w-full rounded-lg border border-border-strong bg-surface-inset px-3 py-2 text-sm text-content placeholder:text-content-muted outline-none focus:border-accent resize-y transition-colors"
            placeholder="Enter a description…"
          />
          <p className="text-xs text-content-tertiary">
            Test results are automatically appended to the HuggingFace card and are not shown here.
          </p>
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
      ) : description ? (
        <div>
          <div
            ref={wrapRef}
            className={`relative overflow-hidden${expanded ? '' : ' max-h-[7em]'}`}
          >
            <p className="text-sm text-content-secondary leading-relaxed whitespace-pre-wrap">
              {description}
            </p>
            {!expanded && overflows && (
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-surface to-transparent pointer-events-none" />
            )}
          </div>
          {(overflows || expanded) && (
            <Button
              variant="ghost"
              onClick={() => setExpanded(e => !e)}
              className="h-6 px-0 text-xs py-0 text-accent hover:text-accent mt-1"
            >
              {expanded ? 'Show less' : 'Show more'}
            </Button>
          )}
        </div>
      ) : (
        <p className="text-sm text-content-muted">No description.</p>
      )}
    </div>
  )
}
