import type { FieldConfig } from '@/types/form'
import s from './fields.module.css'

type Props = Pick<FieldConfig, 'label' | 'content'>

export function LegalCopyBlock({ label, content }: Props) {
  return (
    <div className={s.field}>
      <span className={s.label}>{label}</span>
      <div className={s.legalBox} role="region" aria-label={label} tabIndex={0}>
        {content}
      </div>
    </div>
  )
}
