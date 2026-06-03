import { useFormContext } from 'react-hook-form'
import { AlertCircle } from 'lucide-react'
import type { FieldConfig } from '@/types/form'
import s from './fields.module.css'

type Props = Pick<FieldConfig, 'id' | 'label' | 'hint' | 'required'>

export function NINumberField({ id, label, hint, required }: Props) {
  const { register, formState: { errors } } = useFormContext()
  const error = errors[id]
  const errorId = `${id}-error`
  const hintId  = hint ? `${id}-hint` : undefined
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined

  const { onChange, ...restRegister } = register(id)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\s/g, '').toUpperCase()
    const parts = []
    if (raw.length > 0) parts.push(raw.slice(0, 2))
    if (raw.length > 2) parts.push(raw.slice(2, 4))
    if (raw.length > 4) parts.push(raw.slice(4, 6))
    if (raw.length > 6) parts.push(raw.slice(6, 8))
    if (raw.length > 8) parts.push(raw.slice(8, 9))
    
    e.target.value = parts.join(' ')
    onChange(e)
  }

  return (
    <div className={s.field}>
      <label htmlFor={id} className={s.label}>
        {label}
        {required && <span className={s.required} aria-hidden="true">*</span>}
      </label>
      {hint && <span id={hintId} className={s.hint}>{hint}</span>}
      <input
        id={id}
        type="text"
        autoComplete="off"
        spellCheck={false}
        maxLength={13}
        placeholder="QQ 12 34 56 C"
        aria-describedby={describedBy}
        aria-invalid={!!error}
        aria-required={required}
        className={`${s.niInput} ${error ? s.inputError : ''}`}
        {...restRegister}
        onChange={handleChange}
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
