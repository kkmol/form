const styles = `
.hl-form-launcher-btn {
  appearance: none;
  background: var(--hl-blue-700, #002D72);
  color: white;
  border: none;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 4px;
  cursor: pointer;
  font-family: inherit;
  transition: background-color 0.2s;
}

.hl-form-launcher-btn:hover {
  background: var(--hl-blue-800, #001B44);
}

.hl-form-modal {
  padding: 0;
  border: none;
  border-radius: 12px;
  box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
  width: 100%;
  max-width: 800px;
  height: 90vh;
  max-height: 900px;
  position: relative;
  overflow: hidden;
  background: white;
}

.hl-form-modal::backdrop {
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(2px);
}

.hl-form-modal-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  border: none;
  background: white;
  border-radius: 50%;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #333;
  z-index: 10;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.hl-form-modal-close:hover {
  background: #f1f1f1;
}

.hl-form-iframe {
  width: 100%;
  height: 100%;
  border: none;
  display: block;
}
`;

(function () {
  function injectStyles() {
    if (document.getElementById('hl-form-launcher-styles')) return
    const style = document.createElement('style')
    style.id = 'hl-form-launcher-styles'
    style.textContent = styles
    document.head.appendChild(style)
  }

  function getBaseUrl() {
    // In dev, the script might be loaded from Vite directly
    const script = document.currentScript as HTMLScriptElement
    if (script && script.src) {
      try {
        const url = new URL(script.src)
        // If loaded from dist (hl-form-launcher.js)
        if (url.pathname.endsWith('hl-form-launcher.js')) {
          return url.origin + url.pathname.replace('hl-form-launcher.js', '')
        }
        // If loaded in dev mode from /embed/launcher.ts
        return url.origin + '/'
      } catch (e) {
        return '/'
      }
    }
    return '/'
  }

  function openModal(formId: string, baseUrl: string) {
    const dialog = document.createElement('dialog')
    dialog.className = 'hl-form-modal'
    
    const closeBtn = document.createElement('button')
    closeBtn.className = 'hl-form-modal-close'
    closeBtn.innerHTML = '&times;'
    closeBtn.setAttribute('aria-label', 'Close form')
    closeBtn.onclick = () => {
      dialog.close()
      dialog.remove()
    }

    const iframe = document.createElement('iframe')
    iframe.src = `${baseUrl}#/form/${formId}?embed=true`
    iframe.title = 'HL form'
    iframe.className = 'hl-form-iframe'

    dialog.appendChild(closeBtn)
    dialog.appendChild(iframe)
    document.body.appendChild(dialog)
    dialog.showModal()
  }

  function init() {
    const containers = document.querySelectorAll('[data-hl-form]')
    if (containers.length === 0) return

    injectStyles()
    const baseUrl = getBaseUrl()

    containers.forEach(container => {
      // Don't initialize twice
      if (container.querySelector('.hl-form-launcher-btn')) return

      const formId = container.getAttribute('data-hl-form')
      if (!formId) return

      const button = document.createElement('button')
      button.className = 'hl-form-launcher-btn'
      button.textContent = container.getAttribute('data-hl-label') || 'Start Form'
      
      button.addEventListener('click', () => openModal(formId, baseUrl))
      container.appendChild(button)
    })
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init)
  } else {
    init()
  }
})()
