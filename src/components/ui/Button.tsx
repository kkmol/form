import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import s from './Button.module.css'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size    = 'sm' | 'md' | 'lg'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  iconLeft?: React.ReactNode
  iconRight?: React.ReactNode
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', size = 'md', loading = false, iconLeft, iconRight, children, disabled, className = '', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      aria-disabled={disabled || loading}
      aria-busy={loading}
      className={`${s.btn} ${s[variant]} ${s[size]} ${loading ? s.loading : ''} ${className}`}
      {...rest}
    >
      {loading
        ? <Loader2 size={16} className={s.spinner} aria-hidden="true" />
        : iconLeft && <span className={s.icon} aria-hidden="true">{iconLeft}</span>
      }
      <span>{children}</span>
      {!loading && iconRight && <span className={s.icon} aria-hidden="true">{iconRight}</span>}
    </button>
  )
})
