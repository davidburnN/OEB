import { useEffect, useRef, useState } from 'react'
import type { AppLanguage } from '../i18n/messages'

const copy = {
  'zh-TW': {
    preparing: '正在準備離線使用…',
    ready: '已可離線使用',
    failed: '離線準備未完成，請連線後重新開啟。',
    update: '有新版本。請先完成手上的評估，再更新。',
    refresh: '更新版本',
  },
  en: {
    preparing: 'Preparing offline access…',
    ready: 'Ready for offline use',
    failed: 'Offline setup did not finish. Reopen OEB while connected.',
    update: 'A new version is available. Finish your current assessment before updating.',
    refresh: 'Update version',
  },
}

export function OfflineStatus({ lang }: { lang: AppLanguage }) {
  const supported = import.meta.env.PROD && 'serviceWorker' in navigator
  const [status, setStatus] = useState<'preparing' | 'ready' | 'failed'>('preparing')
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null)
  const [updating, setUpdating] = useState(false)
  const reloadOnActivation = useRef(false)

  useEffect(() => {
    if (!supported) return
    const manifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
    if (!manifest) return

    const serviceWorker = navigator.serviceWorker
    const url = new URL('sw.js', manifest.href)
    let registration: ServiceWorkerRegistration | undefined
    let installing: ServiceWorker | null = null
    let disposed = false

    function refreshStatus() {
      if (disposed || !registration) return
      setWaiting(registration.waiting)
      if (registration.active) setStatus('ready')
      else if (installing?.state === 'redundant') setStatus('failed')
    }

    function observeInstallation() {
      installing?.removeEventListener('statechange', refreshStatus)
      installing = registration?.installing ?? null
      installing?.addEventListener('statechange', refreshStatus)
      refreshStatus()
    }

    function controllerChanged() {
      if (reloadOnActivation.current) {
        window.location.reload()
      } else {
        refreshStatus()
      }
    }

    serviceWorker.addEventListener('controllerchange', controllerChanged)
    void (async () => {
      try {
        // An existing registration lets the status work after an offline launch.
        const existing = await serviceWorker.getRegistration(url.href)
        const current = existing ?? await serviceWorker.register(url.href)
        if (disposed) return
        registration = current
        current.addEventListener('updatefound', observeInstallation)
        observeInstallation()
        if (existing && navigator.onLine) void existing.update().catch(() => {})
      } catch {
        if (!disposed) setStatus('failed')
      }
    })()

    return () => {
      disposed = true
      serviceWorker.removeEventListener('controllerchange', controllerChanged)
      registration?.removeEventListener('updatefound', observeInstallation)
      installing?.removeEventListener('statechange', refreshStatus)
    }
  }, [supported])

  if (!supported) return null
  const labels = copy[lang]

  return (
    <div className="offline-status" role="status" aria-live="polite">
      <span>{waiting ? labels.update : labels[status]}</span>
      {waiting && (
        <button
          type="button"
          className="btn btn-secondary"
          disabled={updating}
          onClick={() => {
            reloadOnActivation.current = true
            setUpdating(true)
            waiting.postMessage('OEB_ACTIVATE_UPDATE')
          }}
        >
          {labels.refresh}
        </button>
      )}
    </div>
  )
}
