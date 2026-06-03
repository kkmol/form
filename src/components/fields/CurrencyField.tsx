import { useFormContext } from 'react-hook-form'
import { AlertCircle } from 'lucide-react'
import type { FieldConfig } from '@/types/form'
import s from './fields.module.css'

type Props = Pick<FieldConfig, 'id' | 'label' | 'hint' | 'required' | 'prefix'>

export function CurrencyField({ id, label, hint, required, prefix = '£' }: Props) {
  const { register, formState: { errors } } = useFormContext()
  const error = errors[id]
  const errorId = `${id}-error`
  const hintId  = hint ? `${id}-hint` : undefined
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined

  return (
    <div className={s.field}>
      <label htmlFor={id} className={s.label}>
        {label}
        {required && <span className={s.required} aria-hidden="true">*</span>}
      </label>
      {hint && <span id={hintId} className={s.hint}>{hint}</span>}
      <div className={s.inputWrapper}>
        <span className={s.prefix} aria-hidden="true">{prefix}</span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          aria-describedby={describedBy}
          aria-invalid={!!error}
          aria-required={required}
          autoComplete="off"
          className={`${s.input} ${s.inputWithPrefix} ${error ? s.inputError : ''}`}
          {...register(id)}
        />
      </div>
      {error && (
        <span id={errorId} role="alert" className={s.error}>
          <AlertCircle size={14} aria-hidden="true" />
          {error.message as string}
        </span>
      )}
    </div>
  )
}
