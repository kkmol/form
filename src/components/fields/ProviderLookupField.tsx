import { useState, useRef, useEffect } from 'react'
import { useFormContext } from 'react-hook-form'
import { Search, Loader2, Building2 } from 'lucide-react'
import type { FieldConfig } from '@/types/form'
import { FieldLabel } from './FieldLabel'
import s from './fields.module.css'

type Props = Pick<FieldConfig, 'id' | 'label' | 'hint' | 'tooltip' | 'required'>

const POPULAR_PROVIDERS = [
  'Vanguard',
  'Hargreaves Lansdown',
  'Nutmeg',
  'Moneybox',
  'AJ Bell',
  'Fidelity',
  'Wealthify',
]

export function ProviderLookupField({ id, label, hint, tooltip, required }: Props) {
  const { register, setValue, watch, formState: { errors } } = useFormContext()
  const error = errors[id]
  const errorId = `${id}-error`
  const hintId = hint ? `${id}-hint` : undefined
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined

  const [query, setQuery] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const currentValue = watch(id)

  useEffect(() => {
    if (currentValue && !query && !showDropdown) {
      setQuery(currentValue)
    }
  }, [currentValue])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filtered = POPULAR_PROVIDERS.filter((p) => p.toLowerCase().includes(query.toLowerCase()))

  const handleSelect = (provider: string) => {
    setQuery(provider)
    setValue(id, provider, { shouldValidate: true, shouldDirty: true })
    setShowDropdown(false)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setQuery(val)
    setValue(id, val, { shouldValidate: true, shouldDirty: true })
    setShowDropdown(true)
  }

  return (
    <div className={s.field} ref={wrapperRef}>
      <FieldLabel id={id} label={label} required={required} tooltip={tooltip} />
      {hint && <span id={hintId} className={s.hint}>{hint}</span>}
      
      <div className={s.inputWrapper}>
        <span className={s.prefix} style={{ left: '12px' }}>
          <Building2 size={18} />
        </span>
        <input
          id={id}
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => setShowDropdown(true)}
          placeholder="e.g. Vanguard or Hargreaves Lansdown"
          className={`${s.input} ${s.inputWithPrefix} ${error ? s.inputError : ''}`}
          style={{ paddingLeft: '40px' }}
          autoComplete="off"
          aria-describedby={describedBy}
          aria-invalid={!!error}
          aria-required={required}
        />
      </div>

      {showDropdown && query.length > 0 && filtered.length > 0 && (
        <div className={s.lookupDropdown}>
          <ul className={s.lookupList}>
            {filtered.map((p) => (
              <li key={p}>
                <button type="button" className={s.lookupItem} onClick={() => handleSelect(p)}>
                  <div className={s.lookupText}>
                    <span className={s.lookupLine}>{p}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {error && (
        <span id={errorId} role="alert" className={s.error}>
          {error.message as string}
        </span>
      )}
    </div>
  )
}
