import { useFormContext } from 'react-hook-form'
import { AlertCircle } from 'lucide-react'
import type { FieldConfig } from '@/types/form'
import s from './fields.module.css'

type Props = Pick<FieldConfig, 'id' | 'label' | 'hint' | 'required'>

export function DateOfBirthField({ id, label, hint, required }: Props) {
  const { register, formState: { errors } } = useFormContext()
  const dayError   = errors[`${id}Day`]
  const monthError = errors[`${id}Month`]
  const yearError  = errors[`${id}Year`]
  const anyError   = dayError || monthError || yearError
  const groupId    = `${id}-group`
  const hintId     = hint ? `${id}-hint` : undefined
  const errorId    = anyError ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <fieldset className={s.field} style={{ border: 'none', padding: 0, margin: 0 }}>
      <legend className={s.label} id={groupId}>
        {label}
        {required && <span className={s.required} aria-hidden="true">*</span>}
      </legend>
      {hint && <span id={hintId} className={s.hint}>{hint}</span>}
      <div className={s.dobWrapper}>
        <div className={s.dobGroup}>
          <span className={s.dobLabel} aria-hidden="true">Day</span>
          <input
            id={`${id}Day`}
            type="text"
            inputMode="numeric"
            maxLength={2}
            placeholder="DD"
            aria-label="Day"
            aria-describedby={describedBy}
            aria-invalid={!!anyError}
            autoComplete="bday-day"
            className={`${s.dobInput} ${s.dobInputDay} ${anyError ? s.inputError : ''}`}
            {...register(`${id}Day`)}
          />
        </div>
        <div className={s.dobGroup}>
          <span className={s.dobLabel} aria-hidden="true">Month</span>
          <input
            id={`${id}Month`}
            type="text"
            inputMode="numeric"
            maxLength={2}
            placeholder="MM"
            aria-label="Month"
            aria-describedby={describedBy}
            aria-invalid={!!anyError}
            autoComplete="bday-month"
            className={`${s.dobInput} ${s.dobInputMonth} ${anyError ? s.inputError : ''}`}
            {...register(`${id}Month`)}
          />
        </div>
        <div className={s.dobGroup}>
          <span className={s.dobLabel} aria-hidden="true">Year</span>
          <input
            id={`${id}Year`}
            type="text"
            inputMode="numeric"
            maxLength={4}
            placeholder="YYYY"
            aria-label="Year"
            aria-describedby={describedBy}
            aria-invalid={!!anyError}
            autoComplete="bday-year"
            className={`${s.dobInput} ${s.dobInputYear} ${anyError ? s.inputError : ''}`}
            {...register(`${id}Year`)}
          />
        </div>
      </div>
      {anyError && (
        <span id={errorId} role="alert" className={s.error}>
          <AlertCircle size={14} aria-hidden="true" />
          {((dayError || monthError || yearError)?.message) as string}
        </span>
      )}
    </fieldset>
  )
}
