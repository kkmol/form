import s from './ProgressRail.module.css'

interface Props {
  steps: Array<{ id: string; title: string }>
  current: number
  onJump: (index: number) => void
  completedUpTo: number
}

export function ProgressRail({ steps, current, onJump, completedUpTo }: Props) {
  return (
    <nav aria-label="Form progress" className={s.rail}>
      <ol className={s.list}>
        {steps.map((step, i) => {
          const done = i < completedUpTo
          const active = i === current
          const reachable = i <= completedUpTo
          return (
            <li key={step.id} className={`${s.item} ${active ? s.active : ''} ${done ? s.done : ''}`}>
              <button
                type="button"
                disabled={!reachable}
                aria-current={active ? 'step' : undefined}
                aria-label={`${step.title}${done ? ' (completed)' : active ? ' (current)' : ''}`}
                onClick={() => reachable && onJump(i)}
                className={s.step}
              >
                <span className={s.dot} aria-hidden="true">
                  {done ? (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                      <path d="M2 5l2.5 2.5L8 2.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : (
                    <span>{i + 1}</span>
                  )}
                </span>
                <span className={s.label}>{step.title}</span>
              </button>
              {i < steps.length - 1 && <div className={`${s.connector} ${done ? s.connectorDone : ''}`} aria-hidden="true" />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
