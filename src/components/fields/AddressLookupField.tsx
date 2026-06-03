import { useState, useRef, useEffect } from 'react'
import { useFormContext } from 'react-hook-form'
import { Search, Loader2, MapPin } from 'lucide-react'
import type { FieldConfig } from '@/types/form'
import s from './fields.module.css'

type Props = Pick<FieldConfig, 'id' | 'label' | 'hint'>

const FAKE_RESULTS = [
  { line1: '1 High Street', line2: '', town: 'London', county: 'Greater London', postcode: 'SW1A 1AA' },
  { line1: '2 High Street', line2: 'Flat 4', town: 'London', county: 'Greater London', postcode: 'SW1A 1AA' },
  { line1: '3 High Street', line2: '', town: 'London', county: 'Greater London', postcode: 'SW1A 1AA' },
]

export function AddressLookupField({ id, label, hint }: Props) {
  const { setValue, watch } = useFormContext()
  const [query, setQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  const addressMode = watch('addressMode') // 'search' | 'manual' | 'selected'

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowResults(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setQuery(val)
    if (val.length > 2) {
      setIsSearching(true)
      setShowResults(true)
      // Fake API delay
      setTimeout(() => {
        setIsSearching(false)
      }, 600)
    } else {
      setShowResults(false)
    }
  }

  const selectAddress = (addr: typeof FAKE_RESULTS[0]) => {
    setValue('addressLine1', addr.line1, { shouldValidate: true })
    setValue('addressLine2', addr.line2, { shouldValidate: true })
    setValue('town', addr.town, { shouldValidate: true })
    setValue('county', addr.county, { shouldValidate: true })
    setValue('postcode', addr.postcode, { shouldValidate: true })
    setValue('addressMode', 'selected')
    setShowResults(false)
    setQuery('')
  }

  const enterManually = () => {
    setValue('addressMode', 'manual')
    setShowResults(false)
  }

  const resetSearch = () => {
    setValue('addressMode', 'search')
    setValue('addressLine1', '')
    setValue('addressLine2', '')
    setValue('town', '')
    setValue('county', '')
    setValue('postcode', '')
  }

  if (addressMode === 'manual' || addressMode === 'selected') {
    return (
      <div className={s.field}>
        <button type="button" onClick={resetSearch} className={s.linkButton}>
          Search for a different address
        </button>
      </div>
    )
  }

  return (
    <div className={s.field} ref={wrapperRef}>
      <label htmlFor={id} className={s.label}>{label}</label>
      {hint && <span className={s.hint}>{hint}</span>}
      
      <div className={s.inputWrapper}>
        <span className={s.prefix} style={{ left: '12px' }}>
          <Search size={18} />
        </span>
        <input
          id={id}
          type="text"
          value={query}
          onChange={handleSearch}
          placeholder="Start typing your address or postcode..."
          className={`${s.input} ${s.inputWithPrefix}`}
          style={{ paddingLeft: '40px' }}
          autoComplete="off"
        />
      </div>

      {showResults && query.length > 2 && (
        <div className={s.lookupDropdown}>
          {isSearching ? (
            <div className={s.lookupState}>
              <Loader2 size={16} className={s.spinner} />
              <span>Searching addresses...</span>
            </div>
          ) : (
            <ul className={s.lookupList}>
              {FAKE_RESULTS.map((addr, i) => (
                <li key={i}>
                  <button type="button" className={s.lookupItem} onClick={() => selectAddress(addr)}>
                    <MapPin size={16} className={s.lookupIcon} />
                    <div className={s.lookupText}>
                      <span className={s.lookupLine}>{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</span>
                      <span className={s.lookupSub}>{addr.town}, {addr.postcode}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div style={{ marginTop: '4px' }}>
        <button type="button" onClick={enterManually} className={s.linkButton}>
          Or enter address manually
        </button>
      </div>
    </div>
  )
}
