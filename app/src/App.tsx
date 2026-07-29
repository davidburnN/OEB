import { useEffect, useState } from 'react'
import type { AppView, RuntimeConfig } from './types'
import { loadRuntimeConfig } from './data/config'
import { AssessPage } from './components/AssessPage'
import { MethodPage } from './components/MethodPage'
import { SettingsPage } from './components/SettingsPage'

export default function App() {
  const [view, setView] = useState<AppView>('assess')
  const [config, setConfig] = useState<RuntimeConfig>(() => loadRuntimeConfig())

  useEffect(() => {
    document.body.classList.toggle('large-text', config.settings.largeText)
  }, [config.settings.largeText])

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">OEB</div>
          <div className="brand-sub">職業暴露分級 · Tier I 工具</div>
        </div>
        <nav className="nav" aria-label="主導覽">
          <button
            type="button"
            className={view === 'assess' ? 'active' : ''}
            onClick={() => setView('assess')}
          >
            評估
          </button>
          <button
            type="button"
            className={view === 'method' ? 'active' : ''}
            onClick={() => setView('method')}
          >
            方法說明
          </button>
          <button
            type="button"
            className={view === 'settings' ? 'active' : ''}
            onClick={() => setView('settings')}
          >
            設定
          </button>
        </nav>
      </header>

      {view === 'assess' ? <AssessPage config={config} /> : null}
      {view === 'method' ? <MethodPage /> : null}
      {view === 'settings' ? (
        <SettingsPage config={config} onChange={setConfig} />
      ) : null}
    </div>
  )
}
