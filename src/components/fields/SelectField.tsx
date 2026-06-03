import * as Select from '@radix-ui/react-select'
import { useFormContext, Controller } from 'react-hook-form'
import { ChevronDown, Check, AlertCircle } from 'lucide-react'
import type { FieldConfig } from '@/types/form'
import s from './fields.module.css'

type Props = Pick<FieldConfig, 'id' | 'label' | 'hint' | 'required' | 'options'>

export function SelectField({ id, label, hint, required, options = [] }: Props) {
  const { control, formState: { errors } } = useFormContext()
  const error = errors[id]
  const errorId = `${id}-error`
  const hintId  = hint ? `${id}-hint` : undefined
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined

  return (
    <div className={s.field}>
      <label id={`${id}-label`} htmlFor={id} className={s.label}>
        {label}
        {required && <span className={s.required} aria-hidden="true">*</span>}
      </label>
      {hint && <span id={hintId} className={s.hint}>{hint}</span>}
      <Controller
        name={id}
        control={control}
        render={({ field }) => (
          <Select.Root
            value={field.value as string}
            onValueChange={(val) => field.onChange(val)}
          >
            <Select.Trigger
              id={id}
              className={`${s.selectTrigger} ${error ? s.inputError : ''}`}
              aria-labelledby={`${id}-label`}
              aria-describedby={describedBy}
              aria-invalid={!!error}
              aria-required={required}
            >
              <Select.Value placeholder="Select an option" />
              <Select.Icon><ChevronDown size={16} /></Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Content className={s.selectContent} position="popper" sideOffset={4}>
                <Select.Viewport>
                  {options.map((opt) => (
                    <Select.Item key={opt.value} value={opt.value} className={s.selectItem}>
                      <Select.ItemText>{opt.label}</Select.ItemText>
                      <Select.ItemIndicator><Check size={14} /></Select.ItemIndicator>
                    </Select.Item>
                  ))}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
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
