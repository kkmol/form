import { useFormContext } from 'react-hook-form'
import { AlertCircle } from 'lucide-react'
import type { FieldConfig } from '@/types/form'
import { FieldLabel } from './FieldLabel'
import s from './fields.module.css'

type Props = Pick<FieldConfig, 'id' | 'label' | 'hint' | 'required' | 'placeholder' | 'autoComplete' | 'tooltip'> & {
  type?: 'text' | 'email' | 'tel'
}

export function TextField({ id, label, hint, required, placeholder, autoComplete, type = 'text', tooltip }: Props) {
  const { register, formState: { errors } } = useFormContext()
  const error = errors[id]
  const errorId = `${id}-error`
  const hintId  = hint ? `${id}-hint` : undefined
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined

  return (
    <div className={s.field}>
      <FieldLabel id={id} label={label} required={required} tooltip={tooltip} />
      {hint && <span id={hintId} className={s.hint}>{hint}</span>}
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-describedby={describedBy}
        aria-invalid={!!error}
        aria-required={required}
        className={`${s.input} ${error ? s.inputError : ''}`}
        {...register(id)}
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
