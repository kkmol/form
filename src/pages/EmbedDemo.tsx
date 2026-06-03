import { useEffect } from 'react'
import { AppHeader } from '@/components/layout/AppHeader'

import s from './EmbedDemo.module.css'

export default function EmbedDemo() {
  useEffect(() => {
    // Load the launcher script
    const script = document.createElement('script')
    script.type = 'module'
    script.src = '/embed/launcher.ts'
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
      const dialog = document.querySelector('dialog.hl-form-modal')
      if (dialog) dialog.remove()
    }
  }, [])

  return (
    <div className={s.page}>
      <AppHeader />
      <main className={s.main}>
        <div className={s.hero}>
          <h1>Partner Portal</h1>
          <p>
            Welcome to the partner demonstration page. We have integrated the Hargreaves
            Lansdown LISA transfer form directly into our workflow.
          </p>
        </div>
        
        <div className={s.content}>
          <div className={s.article}>
            <h2>Why transfer your LISA?</h2>
            <p>
              By transferring your Lifetime ISA to us, you get access to a wider range of
              investments and our award-winning customer service.
            </p>
            
            <div className={s.integrationBox}>
              <h3>Transfer your LISA today</h3>
              <p>Click the button below to start your secure transfer process without leaving this site.</p>
              
              {/* This is the container the launcher script looks for */}
              <div data-hl-form="lisa-transfer" data-hl-label="Transfer my LISA now"></div>
            </div>
            
            <p>
              The process takes about 5 minutes and we will handle the rest with your
              current provider.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
