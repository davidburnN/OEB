import { useEffect, useState } from 'react'
import type { AppView, RuntimeConfig } from './types'
import { loadRuntimeConfig, saveRuntimeConfig } from './data/config'
import { AssessPage } from './components/AssessPage'
import { MethodPage } from './components/MethodPage'
import { Tier2GuidePage } from './components/Tier2GuidePage'
import { SettingsPage } from './components/SettingsPage'
import type { AppLanguage } from './i18n/messages'
import { t } from './i18n/messages'

export default function App() {
  const [view, setView] = useState<AppView>('assess')
  const [config, setConfig] = useState<RuntimeConfig>(() => loadRuntimeConfig())

  const lang: AppLanguage = config.settings.language === 'en' ? 'en' : 'zh-TW'

  useEffect(() => {
    document.body.classList.toggle('large-text', config.settings.largeText)
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant'
  }, [config.settings.largeText, lang])

  function setLanguage(nextLang: AppLanguage) {
    const next: RuntimeConfig = {
      ...config,
      settings: { ...config.settings, language: nextLang },
    }
    saveRuntimeConfig(next)
    setConfig(next)
  }

  const nav: Array<{ id: AppView; label: string; short: string }> = [
    { id: 'assess', label: t(lang, 'nav.assess'), short: t(lang, 'nav.assessShort') },
    { id: 'method', label: t(lang, 'nav.method'), short: t(lang, 'nav.methodShort') },
    { id: 'tier2', label: t(lang, 'nav.tier2'), short: t(lang, 'nav.tier2Short') },
    { id: 'settings', label: t(lang, 'nav.settings'), short: t(lang, 'nav.settingsShort') },
  ]

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">OEB</div>
          <div className="brand-sub">{t(lang, 'brandSub')}</div>
        </div>
        <div className="topbar-right">
          <div className="lang-switch" role="group" aria-label={t(lang, 'lang.label')}>
            <button
              type="button"
              className={lang === 'zh-TW' ? 'active' : ''}
              onClick={() => setLanguage('zh-TW')}
            >
              {t(lang, 'lang.zh')}
            </button>
            <button
              type="button"
              className={lang === 'en' ? 'active' : ''}
              onClick={() => setLanguage('en')}
            >
              {t(lang, 'lang.en')}
            </button>
          </div>
          <nav className="nav" aria-label={lang === 'en' ? 'Main' : '主導覽'}>
            {nav.map((item) => (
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
        </div>
      </header>

      {view === 'assess' ? <AssessPage config={config} /> : null}
      {view === 'method' ? <MethodPage lang={lang} /> : null}
      {view === 'tier2' ? <Tier2GuidePage lang={lang} /> : null}
      {view === 'settings' ? (
        <SettingsPage config={config} onChange={setConfig} />
      ) : null}
    </div>
  )
}
