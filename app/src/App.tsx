import { useEffect, useState } from 'react'
import type { AppView, RuntimeConfig } from './types'
import { loadRuntimeConfig } from './data/config'
import { AssessPage } from './components/AssessPage'
import { MethodPage } from './components/MethodPage'
import { Tier2GuidePage } from './components/Tier2GuidePage'
import { SettingsPage } from './components/SettingsPage'

const NAV: Array<{ id: AppView; label: string; short: string }> = [
  { id: 'assess', label: '評估', short: '評估' },
  { id: 'method', label: 'Tier I 使用說明', short: 'Tier I' },
  { id: 'tier2', label: 'Tier II 使用說明及範例', short: 'Tier II' },
  { id: 'settings', label: '設定', short: '設定' },
]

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
          <div className="brand-sub">職業暴露分級工具</div>
        </div>
        <nav className="nav" aria-label="主導覽">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={view === item.id ? 'active' : ''}
              onClick={() => setView(item.id)}
              aria-current={view === item.id ? 'page' : undefined}
              title={item.label}
            >
              <span className="nav-label-full">{item.label}</span>
              <span className="nav-label-short">{item.short}</span>
            </button>
          ))}
        </nav>
      </header>

      {view === 'assess' ? <AssessPage config={config} /> : null}
      {view === 'method' ? <MethodPage /> : null}
      {view === 'tier2' ? <Tier2GuidePage /> : null}
      {view === 'settings' ? (
        <SettingsPage config={config} onChange={setConfig} />
      ) : null}
    </div>
  )
}
