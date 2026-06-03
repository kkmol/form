import * as Checkbox from '@radix-ui/react-checkbox'
import { useFormContext, Controller } from 'react-hook-form'
import { Check, AlertCircle } from 'lucide-react'
import type { FieldConfig } from '@/types/form'
import s from './fields.module.css'

type Props = Pick<FieldConfig, 'id' | 'label' | 'hint' | 'required'>

export function CheckboxField({ id, label, hint, required }: Props) {
  const { control, formState: { errors } } = useFormContext()
  const error = errors[id]
  const errorId = `${id}-error`
  const hintId  = hint ? `${id}-hint` : undefined
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined

  return (
    <div className={s.field}>
      {hint && <span id={hintId} className={s.hint}>{hint}</span>}
      <Controller
        name={id}
        control={control}
        render={({ field }) => (
          <div className={s.checkboxWrapper}>
            <Checkbox.Root
              id={id}
              checked={field.value as boolean}
              onCheckedChange={field.onChange}
              aria-describedby={describedBy}
              aria-invalid={!!error}
              aria-required={required}
              className={s.checkboxRoot}
            >
              <Checkbox.Indicator>
                <Check size={12} strokeWidth={3} color="white" />
              </Checkbox.Indicator>
            </Checkbox.Root>
            <label htmlFor={id} className={s.checkboxLabel}>
              {label}
              {required && <span className={s.required} aria-hidden="true">*</span>}
            </label>
          </div>
        )}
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
