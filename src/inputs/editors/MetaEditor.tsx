import { useState } from 'react'
import { Check } from 'lucide-react'
import Button from '../../primitives/buttons/Button'
import EditButton from '../../primitives/buttons/EditButton'

interface MetaFieldDef {
  key: string
  label: string
  value: string | null | undefined
  options: string[]
  optionLabels?: Record<string, string>
  valueClassName?: string
  readonly?: boolean
}

interface Props {
  title: string
  fields: MetaFieldDef[]
  onSave: (values: Record<string, string | null>) => Promise<boolean>
  saving: boolean
  canEdit?: boolean
}

export default function MetaEditor({ title, fields, onSave, saving, canEdit = true }: Props) {
  const [editing, setEditing] = useState(false)
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  const enterEdit = () => {
    setDrafts(Object.fromEntries(fields.map(f => [f.key, f.value ?? ''])))
    setEditing(true)
  }

  const cancel = () => setEditing(false)

  const save = async () => {
    const values = Object.fromEntries(
      fields.map(f => [f.key, drafts[f.key] || null])
    )
    const ok = await onSave(values)
    if (ok) setEditing(false)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-content">{title}</h2>
        {canEdit && !editing && <EditButton onClick={enterEdit} />}
      </div>

      {editing ? (
        <div className="space-y-3">
          <div className={`grid gap-3 ${fields.length >= 4 ? 'grid-cols-4' : fields.length === 3 ? 'grid-cols-3' : fields.length === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {fields.map(f => (
              <div key={f.key} className="space-y-1">
                <span className="text-xs text-content-tertiary">{f.label}</span>
                {f.readonly ? (
                  <div className="w-full rounded-lg border border-border bg-surface-inset px-3 py-2 text-sm text-content-muted">
                    {f.optionLabels?.[f.value ?? ''] ?? f.value ?? '-'}
                  </div>
                ) : (
                  <select
                    value={drafts[f.key] ?? ''}
                    onChange={e => setDrafts(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full rounded-lg border border-border bg-surface-inset text-content text-sm px-3 py-2 focus:outline-none focus:border-accent"
                  >
                    <option value="">- none -</option>
                    {f.options.map(opt => (
                      <option key={opt} value={opt}>{f.optionLabels?.[opt] ?? opt}</option>
                    ))}
                  </select>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={save} disabled={saving} className="text-xs h-7 px-3">
              <Check className="w-3 h-3" />
              {saving ? 'Saving…' : 'Save'}
            </Button>
            <Button variant="ghost" onClick={cancel} disabled={saving} className="text-xs h-7 px-3">
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className={`grid gap-3 pt-1 items-stretch ${fields.length >= 4 ? 'grid-cols-4' : fields.length === 3 ? 'grid-cols-3' : fields.length === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {fields.map(f => (
            <div key={f.key} className="bg-surface-inset rounded-xl px-3 py-4 flex h-full min-h-[5.5rem] flex-col justify-center gap-1.5">
              <p className="text-xs text-content-muted">{f.label}</p>
              {f.value
                ? <p className={`text-sm font-medium ${f.valueClassName ?? 'text-content'}`}>{f.optionLabels?.[f.value] ?? f.value}</p>
                : <p className="text-sm text-content-muted">-</p>
              }
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
