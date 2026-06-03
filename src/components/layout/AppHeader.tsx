import { Link } from 'react-router-dom'
import { A11yToolbar } from '@/components/ui/A11yToolbar'
import s from './AppHeader.module.css'

interface Props {
  right?: React.ReactNode
}

export function AppHeader({ right }: Props) {
  return (
    <header className={s.header}>
      <div className={s.inner}>
        <div style={{ display: 'flex', gap: 'var(--s-4)', alignItems: 'center' }}>
          <Link to="/" className={s.brand}>
            <div className={s.mark} aria-hidden="true">HL</div>
            <div>
              <b className={s.name}>Forms framework</b>
              <span className={s.sub}>Proof of concept</span>
            </div>
          </Link>
          <A11yToolbar />
        </div>
        {right && <div className={s.right}>{right}</div>}
      </div>
    </header>
  )
}
