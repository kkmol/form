import React from 'react'
import s from './fields.module.css'

interface FieldLabelProps {
  id: string
  label: string
  required?: boolean
  tooltip?: string
}

export function FieldLabel({ id, label, required, tooltip }: FieldLabelProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <label htmlFor={id} className={s.label} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        {label}
        {required && <span className={s.required} aria-hidden="true">*</span>}
      </label>
      {tooltip && (
        <div className={s.tooltipWrap}>
          <button type="button" className={s.tooltipTrigger} aria-label={`More info about ${label}`}>?</button>
          <div className={s.tooltipContent} role="tooltip">{tooltip}</div>
        </div>
      )}
    </div>
  )
}
