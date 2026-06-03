import { useRef } from 'react'
import { useFormContext } from 'react-hook-form'
import { AlertCircle } from 'lucide-react'
import type { FieldConfig } from '@/types/form'
import s from './fields.module.css'

type Props = Pick<FieldConfig, 'id' | 'label' | 'hint' | 'required'>

export function SortCodeField({ id, label, hint, required }: Props) {
  const { setValue, watch, formState: { errors } } = useFormContext()
  const error = errors[id]
  const value = (watch(id) as string) ?? ''
  const parts = value.split('-')
  const refs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)]
  const errorId = `${id}-error`
  const hintId  = hint ? `${id}-hint` : undefined
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined

  const handleChange = (index: number, raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2)
    const next = [parts[0] ?? '', parts[1] ?? '', parts[2] ?? '']
    next[index] = digits
    setValue(id, next.join('-'), { shouldValidate: true })
    if (digits.length === 2 && index < 2) {
      refs[index + 1].current?.focus()
    }
  }

  const inputClass = `${s.sortInput} ${error ? s.inputError : ''}`

  return (
    <div className={s.field}>
      <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
        <legend className={s.label}>
          {label}
          {required && <span className={s.required} aria-hidden="true">*</span>}
        </legend>
        {hint && <span id={hintId} className={s.hint}>{hint}</span>}
        <div className={s.sortRow} aria-describedby={describedBy}>
          {[0, 1, 2].map((i) => (
            <>
              <input
                key={i}
                ref={refs[i]}
                type="text"
                inputMode="numeric"
                maxLength={2}
                placeholder="00"
                aria-label={`Sort code part ${i + 1} of 3`}
                aria-invalid={!!error}
                value={parts[i] ?? ''}
                onChange={(e) => handleChange(i, e.target.value)}
                className={inputClass}
              />
              {i < 2 && <span className={s.sortSep} aria-hidden="true">—</span>}
            </>
          ))}
        </div>
      </fieldset>
      {error && (
        <span id={errorId} role="alert" className={s.error}>
          <AlertCircle size={14} aria-hidden="true" />
          {error.message as string}
        </span>
      )}
    </div>
  )
}
