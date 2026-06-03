import { useState, useRef } from 'react'
import { useFormContext, Controller } from 'react-hook-form'
import { UploadCloud, X, FileText, AlertCircle } from 'lucide-react'
import type { FieldConfig } from '@/types/form'
import s from './fields.module.css'

type Props = Pick<FieldConfig, 'id' | 'label' | 'hint' | 'required'>

export function FileUploadField({ id, label, hint, required }: Props) {
  const { control, formState: { errors } } = useFormContext()
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const error = errors[id]
  const errorId = `${id}-error`
  const hintId  = hint ? `${id}-hint` : undefined
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined

  return (
    <div className={s.field}>
      <span className={s.label} id={`${id}-label`}>
        {label}
        {required && <span className={s.required} aria-hidden="true">*</span>}
      </span>
      {hint && <span id={hintId} className={s.hint}>{hint}</span>}
      <Controller
        name={id}
        control={control}
        defaultValue={[]}
        render={({ field }) => {
          const files: File[] = field.value ?? []
          return (
            <>
              <div
                className={s.fileZone}
                data-dragging={dragging}
                role="button"
                tabIndex={0}
                aria-labelledby={`${id}-label`}
                aria-describedby={describedBy}
                aria-invalid={!!error}
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => e.key === 'Enter' || e.key === ' ' ? inputRef.current?.click() : undefined}
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragging(false)
                  const dropped = Array.from(e.dataTransfer.files)
                  field.onChange([...files, ...dropped])
                }}
              >
                <UploadCloud size={24} color="var(--fg-2)" />
                <p className={s.fileZoneText}>
                  <strong style={{ color: 'var(--accent)' }}>Click to upload</strong> or drag and drop<br />
                  PDF, JPG or PNG — max 10 MB
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  multiple
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const chosen = Array.from(e.target.files ?? [])
                    field.onChange([...files, ...chosen])
                    e.target.value = ''
                  }}
                />
              </div>
              {files.length > 0 && (
                <ul className={s.fileList} aria-label="Uploaded files">
                  {files.map((file, i) => (
                    <li key={i} className={s.fileItem}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <FileText size={14} color="var(--fg-2)" />
                        {file.name}
                      </span>
                      <button
                        type="button"
                        className={s.fileRemove}
                        aria-label={`Remove ${file.name}`}
                        onClick={() => field.onChange(files.filter((_, j) => j !== i))}
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )
        }}
      />
      {error && (
        <span id={errorId} role="alert" className={s.error}>
          <AlertCircle size={14} aria-hidden="true" />
          {error.message as string}
        </span>
      )}
    </div>
  )
}
