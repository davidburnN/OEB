import { useEffect, useRef, useState } from 'react'
import type { AppView, RuntimeConfig } from './types'
import { loadRuntimeConfig, saveRuntimeConfig } from './data/config'
import { AssessPage } from './components/AssessPage'
import { MethodPage } from './components/MethodPage'
import { Tier2GuidePage } from './components/Tier2GuidePage'
import { SettingsPage } from './components/SettingsPage'
import { OfflineStatus } from './components/OfflineStatus'
import { BackToTop } from './components/BackToTop'
import type { AppLanguage } from './i18n/messages'
import { t } from './i18n/messages'

export default function App() {
  const [view, setView] = useState<AppView>('assess')
  const [menuOpen, setMenuOpen] = useState(false)
  const [tutorialOpen, setTutorialOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const tutorialButton = useRef<HTMLButtonElement>(null)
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

  function closeTutorial() {
    setTutorialOpen(false)
    tutorialButton.current?.focus({ preventScroll: true })
  }

  const nav: Array<{ id: AppView; label: string }> = [
    { id: 'assess', label: t(lang, 'nav.assess') },
    { id: 'method', label: t(lang, 'nav.method') },
    { id: 'tier2', label: t(lang, 'nav.tier2') },
    { id: 'settings', label: t(lang, 'nav.settings') },
  ]

  return (
    <div className="app-shell">
      <header className="topbar" tabIndex={-1}>
        <div className="brand">
          <div className="brand-mark">OEB</div>
          <div className="brand-sub">{t(lang, 'brandSub')}</div>
        </div>
        <div
          className="topbar-right"
          onKeyDown={(event) => {
            if (event.key !== 'Escape' || !menuOpen) return
            setMenuOpen(false)
            menuButton.current?.focus({ preventScroll: true })
          }}
        >
          <div className="header-tools">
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
            <div className="header-actions">
              {(view === 'assess' || view === 'settings') && (
                <button
                  type="button"
                  ref={tutorialButton}
                  className="tutorial-toggle"
                  aria-pressed={tutorialOpen}
                  onClick={() => {
                    setMenuOpen(false)
                    setTutorialOpen((open) => !open)
                  }}
                >
                  {t(lang, 'assess.tutorial')}
                </button>
              )}
              <button
                type="button"
                className="nav-toggle"
                ref={menuButton}
                aria-expanded={menuOpen}
                aria-controls="main-nav"
                onClick={() => setMenuOpen((open) => !open)}
              >
                <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
                {t(lang, 'nav.menu')}
              </button>
            </div>
          </div>
          <nav id="main-nav" className={menuOpen ? 'nav is-open' : 'nav'} aria-label={lang === 'en' ? 'Main' : '主導覽'}>
            {nav.map((item) => (
              <button
                key={item.id}
                type="button"
                className={view === item.id ? 'active' : ''}
                onClick={() => {
                  if (item.id !== view) setTutorialOpen(false)
                  setView(item.id)
                  if (menuOpen) menuButton.current?.focus({ preventScroll: true })
                  setMenuOpen(false)
                }}
                aria-current={view === item.id ? 'page' : undefined}
                title={item.label}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <OfflineStatus lang={lang} />

      {view === 'assess' ? <AssessPage config={config} onExit={tutorialOpen ? closeTutorial : undefined} /> : null}
      {view === 'method' ? <MethodPage lang={lang} /> : null}
      {view === 'tier2' ? <Tier2GuidePage lang={lang} /> : null}
      {view === 'settings' ? (
        <SettingsPage config={config} onChange={setConfig} onExit={tutorialOpen ? closeTutorial : undefined} />
      ) : null}
      <BackToTop lang={lang} />
    </div>
  )
}
