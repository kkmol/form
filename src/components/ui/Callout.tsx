import { Info, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'
import s from './Callout.module.css'

type Variant = 'info' | 'warning' | 'success' | 'error'

interface Props {
  variant?: Variant
  title?: string
  children: React.ReactNode
}

const icons = {
  info:    Info,
  warning: AlertTriangle,
  success: CheckCircle,
  error:   XCircle,
}

export function Callout({ variant = 'info', title, children }: Props) {
  const Icon = icons[variant]
  return (
    <div className={`${s.callout} ${s[variant]}`} role={variant === 'error' ? 'alert' : 'note'}>
      <Icon size={16} className={s.icon} aria-hidden="true" />
      <div className={s.body}>
        {title && <strong className={s.title}>{title}</strong>}
        <div className={s.content}>{children}</div>
      </div>
    </div>
  )
}
