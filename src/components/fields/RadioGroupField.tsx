import * as RadioGroup from '@radix-ui/react-radio-group'
import { useFormContext, Controller } from 'react-hook-form'
import { AlertCircle } from 'lucide-react'
import type { FieldConfig } from '@/types/form'
import s from './fields.module.css'

type Props = Pick<FieldConfig, 'id' | 'label' | 'hint' | 'required' | 'options'>

export function RadioGroupField({ id, label, hint, required, options = [] }: Props) {
  const { control, formState: { errors } } = useFormContext()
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
        render={({ field }) => (
          <RadioGroup.Root
            value={field.value as string}
            onValueChange={field.onChange}
            aria-labelledby={`${id}-label`}
            aria-describedby={describedBy}
            aria-invalid={!!error}
            aria-required={required}
            className={s.radioGroup}
          >
            {options.map((opt) => (
              <RadioGroup.Item
                key={opt.value}
                value={opt.value}
                id={`${id}-${opt.value}`}
                className={s.radioItem}
              >
                <div className={s.radioIndicator}>
                  <RadioGroup.Indicator>
                    <div className={s.radioDot} />
                  </RadioGroup.Indicator>
                </div>
                <label htmlFor={`${id}-${opt.value}`} className={s.radioText}>
                  {opt.label}
                </label>
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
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
