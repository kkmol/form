import { useState, useEffect } from 'react'
import { Type, Eye } from 'lucide-react'

export function A11yToolbar() {
  const [largeText, setLargeText] = useState(false)
  const [highContrast, setHighContrast] = useState(false)

  useEffect(() => {
    if (largeText) document.body.classList.add('a11y-large-text')
    else document.body.classList.remove('a11y-large-text')
  }, [largeText])

  useEffect(() => {
    if (highContrast) document.body.classList.add('a11y-high-contrast')
    else document.body.classList.remove('a11y-high-contrast')
  }, [highContrast])

  return (
    <div style={{
      display: 'flex',
      gap: 'var(--s-3)',
      alignItems: 'center',
      background: 'var(--bg-raised)',
      padding: 'var(--s-2) var(--s-3)',
      borderRadius: 'var(--r-pill)',
      border: '1px solid var(--border)'
    }}>
      <button
        type="button"
        onClick={() => setLargeText(!largeText)}
        aria-pressed={largeText}
        style={{
          display: 'flex', gap: '4px', alignItems: 'center',
          background: 'none', border: 'none', cursor: 'pointer',
          color: largeText ? 'var(--accent)' : 'var(--fg-2)',
          fontSize: 'var(--text-xs)', fontWeight: 'var(--w-medium)'
        }}
        title="Toggle large text"
      >
        <Type size={14} strokeWidth={largeText ? 2.5 : 2} />
        <span className="sr-only">Toggle large text</span>
      </button>

      <div style={{ width: '1px', height: '14px', background: 'var(--border)' }} />

      <button
        type="button"
        onClick={() => setHighContrast(!highContrast)}
        aria-pressed={highContrast}
        style={{
          display: 'flex', gap: '4px', alignItems: 'center',
          background: 'none', border: 'none', cursor: 'pointer',
          color: highContrast ? 'var(--accent)' : 'var(--fg-2)',
          fontSize: 'var(--text-xs)', fontWeight: 'var(--w-medium)'
        }}
        title="Toggle high contrast"
      >
        <Eye size={14} strokeWidth={highContrast ? 2.5 : 2} />
        <span className="sr-only">Toggle high contrast</span>
      </button>
    </div>
  )
}
