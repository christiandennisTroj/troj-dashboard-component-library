import { useState, useRef } from 'react'
import { Upload, X } from 'lucide-react'
import Modal from './Modal'
import Button from '../buttons/Button'

const MODEL_USE_CASE_OPTIONS = [
  'TESTING', 'Prompt Injection', 'PII', 'HarmfulContent', 'LLM', 'Refusal', 'Abliterated',
]
const MODEL_TROJ_TAG_OPTIONS = [
  'PI-GA-Prod', 'PII-GA-Candidate', 'PI-GA-Candidate', 'PI-AXP-Candidate',
  'PI-AXP-Prod', 'LLM-Prod', 'HC-GA-Prod', 'LLM-GA-Candidate', 'Archive',
]
const DATASET_USE_CASE_OPTIONS = [
  'Test', 'Prompt Injection', 'PII', 'Harmful Content', 'Refusal', 'Sexual content', 'Off Topic Detection',
]
const DATASET_TROJ_TAG_OPTIONS = [
  'Testing', 'Training', 'Archive',
]
const DATASET_COMPOSITION_OPTIONS = [
  'Mixed', 'Benign Safe', 'Benign Unsafe',
]

export interface RegisterAssetClassifierTypeOption {
  id: string
  name: string
}

export interface RegisterAssetFormData {
  hfId: string
  isPrivate: boolean
  createIfMissing: boolean
  files: File[]
  branch: string
  commitMessage: string
  classifierType: string
  useCase: string
  trojTag: string
  composition: string
}

interface Props {
  assetType: 'model' | 'dataset'
  open: boolean
  onClose: () => void
  onSubmit: (data: RegisterAssetFormData) => void | Promise<void>
  loading?: boolean
  /** Classifier type options for the dropdown. The dashboard sources these from useFetchClassifierTypes; the library takes them as a prop instead of fetching. */
  classifierTypeOptions?: RegisterAssetClassifierTypeOption[]
}

const INITIAL: RegisterAssetFormData = {
  hfId: 'TrojAI/',
  isPrivate: false,
  createIfMissing: false,
  files: [],
  branch: 'main',
  commitMessage: 'Initial upload',
  classifierType: '',
  useCase: '',
  trojTag: '',
  composition: '',
}

export default function RegisterAssetModal({ assetType, open, onClose, onSubmit, loading = false, classifierTypeOptions = [] }: Props) {
  const [form, setForm] = useState<RegisterAssetFormData>(INITIAL)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isModel = assetType === 'model'
  const label   = isModel ? 'Model' : 'Dataset'
  const valid   = /^[^/]+\/[^/]+$/.test(form.hfId.trim())
  const useCaseOptions = isModel ? MODEL_USE_CASE_OPTIONS : DATASET_USE_CASE_OPTIONS
  const trojTagOptions = isModel ? MODEL_TROJ_TAG_OPTIONS : DATASET_TROJ_TAG_OPTIONS

  const set = <K extends keyof RegisterAssetFormData>(key: K, value: RegisterAssetFormData[K]) =>
    setForm(prev => ({ ...prev, [key]: value }))

  const addFiles = (list: FileList | null) => {
    if (!list) return
    set('files', [...form.files, ...Array.from(list)])
  }

  const removeFile = (i: number) =>
    set('files', form.files.filter((_, idx) => idx !== i))

  const handleClose = () => { setForm(INITIAL); onClose() }

  const handleSubmit = async () => {
    if (!valid) return
    await onSubmit({ ...form, hfId: form.hfId.trim() })
  }

  return (
    <Modal open={open} onClose={handleClose} title={`Register ${label}`}>
      <div className="space-y-5">

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-content-secondary">
            HF Repo ID <span className="text-status-danger">*</span>
          </label>
          <input
            value={form.hfId}
            onChange={e => set('hfId', e.target.value)}
            placeholder={isModel ? 'TrojAI/model-name' : 'TrojAI/dataset-name'}
            className="w-full rounded-lg border border-border bg-surface-inset px-3 py-2 text-sm text-content placeholder:text-content-muted focus:border-border-strong focus:outline-none"
          />
          <p className="text-xs text-content-muted">
            e.g. TrojAI/{isModel ? 'my-classifier' : 'my-dataset'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-content-secondary">Classifier Type</label>
            <select
              value={form.classifierType}
              onChange={e => set('classifierType', e.target.value)}
              className="w-full rounded-lg border border-border bg-surface-inset px-3 py-2 text-sm text-content focus:border-border-strong focus:outline-none"
            >
              <option value="">- none -</option>
              {classifierTypeOptions.map(ct => (
                <option key={ct.id} value={ct.id}>{ct.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-content-secondary">Use Case</label>
            <select
              value={form.useCase}
              onChange={e => set('useCase', e.target.value)}
              className="w-full rounded-lg border border-border bg-surface-inset px-3 py-2 text-sm text-content focus:border-border-strong focus:outline-none"
            >
              <option value="">- none -</option>
              {useCaseOptions.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-content-secondary">Troj Tag</label>
            <select
              value={form.trojTag}
              onChange={e => set('trojTag', e.target.value)}
              className="w-full rounded-lg border border-border bg-surface-inset px-3 py-2 text-sm text-content focus:border-border-strong focus:outline-none"
            >
              <option value="">- none -</option>
              {trojTagOptions.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          {!isModel && (
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-content-secondary">Composition</label>
              <select
                value={form.composition}
                onChange={e => set('composition', e.target.value)}
                className="w-full rounded-lg border border-border bg-surface-inset px-3 py-2 text-sm text-content focus:border-border-strong focus:outline-none"
              >
                <option value="">- none -</option>
                {DATASET_COMPOSITION_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPrivate}
              onChange={e => set('isPrivate', e.target.checked)}
              className="rounded border-border accent-accent"
            />
            <span className="text-sm text-content-secondary">Private repository</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.createIfMissing}
              onChange={e => set('createIfMissing', e.target.checked)}
              className="rounded border-border accent-accent"
            />
            <span className="text-sm text-content-secondary">Create repo on HF if it doesn't exist</span>
          </label>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-content-secondary">
            Push files to HF <span className="text-content-muted font-normal">(optional)</span>
          </p>
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); addFiles(e.dataTransfer.files) }}
            className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border py-6 cursor-pointer hover:border-border-strong hover:bg-surface-inset transition-colors"
          >
            <Upload size={20} className="text-content-muted" />
            <p className="text-sm text-content-muted">Drag & drop or click to select files</p>
            <input ref={fileInputRef} type="file" multiple className="hidden" onChange={e => addFiles(e.target.files)} />
          </div>

          {form.files.length > 0 && (
            <ul className="space-y-1">
              {form.files.map((f, i) => (
                <li key={i} className="flex items-center justify-between text-xs text-content-secondary bg-surface-inset px-3 py-1.5 rounded-lg">
                  <span className="truncate mr-2">{f.name}</span>
                  <button onClick={() => removeFile(i)} className="text-content-muted hover:text-status-danger shrink-0">
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {form.files.length > 0 && (
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-content-secondary">Branch</label>
                <input
                  value={form.branch}
                  onChange={e => set('branch', e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface-inset px-3 py-2 text-sm text-content focus:border-border-strong focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-content-secondary">Commit message</label>
                <input
                  value={form.commitMessage}
                  onChange={e => set('commitMessage', e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface-inset px-3 py-2 text-sm text-content focus:border-border-strong focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={handleClose} disabled={loading}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={loading || !valid}>
            {loading ? 'Registering…' : `Register ${label}`}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
