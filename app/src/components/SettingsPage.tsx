import { useRef, useState } from 'react'
import type { RuntimeConfig } from '../types'
import {
  clearRuntimeConfig,
  createBuiltinConfig,
  downloadJson,
  formatExportFilename,
  saveRuntimeConfig,
  toExportBundle,
  validateConfigBundle,
} from '../data/config'
import { DEMO_MAPPING_HINT_THRESHOLD } from '../data/defaults'

interface Props {
  config: RuntimeConfig
  onChange: (next: RuntimeConfig) => void
}

export function SettingsPage({ config, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)

  function exportConfig() {
    const bundle = toExportBundle(config)
    downloadJson(formatExportFilename(), bundle)
    setMessage({ type: 'ok', text: '已匯出目前設定檔' })
  }

  async function importFile(file: File) {
    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as unknown
      const validated = validateConfigBundle(parsed)
      if (!validated.ok) {
        setMessage({ type: 'error', text: `匯入失敗：${validated.error}` })
        return
      }

      const incoming = validated.value
      const ok = window.confirm(
        [
          '確定要以匯入檔覆蓋目前設定？',
          '',
          `目前 mappingVersion：${config.policy.mappingVersion}`,
          `匯入 mappingVersion：${incoming.policy.mappingVersion}`,
          `目前 CAS 筆數：${config.data.pelTwCasList.length}`,
          `匯入 CAS 筆數：${incoming.data.pelTwCasList.length}`,
          `目前映射筆數：${config.data.tier1Mapping.length}`,
          `匯入映射筆數：${incoming.data.tier1Mapping.length}`,
        ].join('\n'),
      )
      if (!ok) {
        setMessage({ type: 'ok', text: '已取消匯入，維持原設定' })
        return
      }

      const next: RuntimeConfig = {
        schemaVersion: incoming.schemaVersion,
        settings: incoming.settings,
        policy: incoming.policy,
        data: incoming.data,
        source: 'imported',
        importedAt: new Date().toISOString(),
      }
      saveRuntimeConfig(next)
      onChange(next)
      setMessage({ type: 'ok', text: '設定檔已匯入並套用' })
    } catch {
      setMessage({ type: 'error', text: '匯入失敗：JSON 格式錯誤' })
    }
  }

  function restoreDefault() {
    const ok = window.confirm('確定恢復內建預設？將清除本機覆蓋設定。')
    if (!ok) return
    clearRuntimeConfig()
    const next = createBuiltinConfig()
    onChange(next)
    setMessage({ type: 'ok', text: '已恢復內建預設' })
  }

  function toggleLargeText() {
    const next: RuntimeConfig = {
      ...config,
      settings: { ...config.settings, largeText: !config.settings.largeText },
    }
    saveRuntimeConfig(next)
    onChange(next)
  }

  return (
    <section className="panel">
      <h2>設定</h2>
      <p className="lede">
        匯入／匯出 JSON 設定檔（含完整 H→Band 對照）。公開站只內建精簡示範映射；組織 know-how 請用本機設定檔匯入，勿推上公開 repo。
      </p>

      <div className="meta-row">
        <span>schemaVersion：{config.schemaVersion}</span>
        <span>mappingVersion：{config.policy.mappingVersion}</span>
        <span>來源：{config.source === 'builtin' ? '內建預設（公開精簡）' : '已匯入'}</span>
        <span>最後匯入：{config.importedAt ?? '—'}</span>
      </div>

      <div className="meta-row" style={{ marginTop: 10 }}>
        <span>映射筆數：{config.data.tier1Mapping.length}</span>
        <span>排除碼：{config.data.excludedHCodes.length}</span>
        <span>PEL CAS：{config.data.pelTwCasList.length}</span>
      </div>

      {config.data.tier1Mapping.length < DEMO_MAPPING_HINT_THRESHOLD ? (
        <div className="toast" style={{ marginTop: 12 }}>
          目前映射較精簡（公開示範）。正式使用請匯入完整 <code>.oeb.json</code>
          （本機可參考 <code>data/private/</code>，該目錄不進 git）。
        </div>
      ) : null}

      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={() => fileRef.current?.click()}>
          匯入設定檔
        </button>
        <button type="button" className="btn btn-secondary" onClick={exportConfig}>
          匯出設定檔
        </button>
        <button type="button" className="btn btn-danger" onClick={restoreDefault}>
          恢復預設
        </button>
        <button type="button" className="btn btn-secondary" onClick={toggleLargeText}>
          {config.settings.largeText ? '關閉大字級' : '開啟大字級'}
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept=".json,.oeb.json,application/json"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void importFile(file)
          e.target.value = ''
        }}
      />

      {message ? <div className={`toast ${message.type}`}>{message.text}</div> : null}

      <p className="footer-note">
        載入順序：內建預設 → localStorage 偏好／快取 → 手動匯入檔（最高優先）。匯入失敗不會中斷主流程。
      </p>
    </section>
  )
}
