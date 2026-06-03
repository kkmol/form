import { createContext, useContext, useState, useEffect } from 'react'
import { Smartphone, UserCheck, Type, Eye } from 'lucide-react'

interface AppContextType {
  isLoggedIn: boolean
  setIsLoggedIn: (v: boolean) => void
  isMobilePreview: boolean
  setIsMobilePreview: (v: boolean) => void
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isMobilePreview, setIsMobilePreview] = useState(false)
  
  useEffect(() => {
    if (isMobilePreview) {
      document.body.style.backgroundColor = 'var(--bg-quiet)'
    } else {
      document.body.style.backgroundColor = ''
    }
  }, [isMobilePreview])
  
  return (
    <AppContext.Provider value={{ isLoggedIn, setIsLoggedIn, isMobilePreview, setIsMobilePreview }}>
      {/* The main app container */}
      <div 
        className={isMobilePreview ? 'mobile-preview-active' : ''} 
        style={isMobilePreview ? {
          maxWidth: 390, 
          height: 844, 
          margin: '2rem auto', 
          border: '12px solid #000', 
          borderRadius: 40, 
          overflow: 'auto', 
          boxShadow: 'var(--shadow-lg)', 
          position: 'relative',
          backgroundColor: 'var(--bg)'
        } : {}}
      >
        {children}
      </div>

      {/* Floating Demo Toolbar */}
      <div style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        background: 'var(--bg-raised)',
        padding: '8px 16px',
        borderRadius: '999px',
        boxShadow: 'var(--shadow-lg)',
        border: '1px solid var(--border-strong)',
        display: 'flex',
        gap: '12px',
        alignItems: 'center',
        zIndex: 9999
      }}>
        <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--fg-2)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Dev Toggles
        </span>
        <div style={{ width: '1px', height: '16px', background: 'var(--border)' }} />
        
        <button
          type="button"
          onClick={() => setIsMobilePreview(!isMobilePreview)}
          style={{
            display: 'flex', gap: '6px', alignItems: 'center',
            background: 'none', border: 'none', cursor: 'pointer',
            color: isMobilePreview ? 'var(--accent)' : 'var(--fg)',
            fontSize: 'var(--text-xs)', fontWeight: 'var(--w-medium)'
          }}
        >
          <Smartphone size={16} strokeWidth={isMobilePreview ? 2.5 : 2} />
          Mobile
        </button>

        <button
          type="button"
          onClick={() => setIsLoggedIn(!isLoggedIn)}
          style={{
            display: 'flex', gap: '6px', alignItems: 'center',
            background: 'none', border: 'none', cursor: 'pointer',
            color: isLoggedIn ? 'var(--accent)' : 'var(--fg)',
            fontSize: 'var(--text-xs)', fontWeight: 'var(--w-medium)'
          }}
        >
          <UserCheck size={16} strokeWidth={isLoggedIn ? 2.5 : 2} />
          Logged {isLoggedIn ? 'In' : 'Out'}
        </button>
      </div>
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
