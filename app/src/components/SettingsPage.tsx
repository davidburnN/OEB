import { useRef, useState, type FormEvent } from 'react'
import type { Band, RuntimeConfig, Tier1MappingRow } from '../types'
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
import { isTier1MappingValid } from '../data/tier1Criteria'
import { normalizeCas, normalizeHKey } from '../engine/tier1'
import type { AppLanguage } from '../i18n/messages'
import { t } from '../i18n/messages'
import { HMultiSelect } from './HMultiSelect'
import { TutorialPanel } from './TutorialPanel'

interface Props {
  config: RuntimeConfig
  onChange: (next: RuntimeConfig) => void
  onExit?: () => void
}

type SettingsTab = 'files' | 'mapping' | 'excluded' | 'pel' | 'meta'
const tutorialTabs: SettingsTab[] = ['mapping', 'excluded', 'pel', 'meta', 'files']

const BANDS: Band[] = ['C', 'D', 'E']

const CUSTOM_ENDPOINT = '__custom_endpoint__'

/** Standard choices for health_endpoint, which is stored as text. */
const ENDPOINT_SUGGESTIONS: Record<AppLanguage, string[]> = {
  'zh-TW': [
    '致癌性',
    '生殖細胞致突變毒性',
    '特定標的器官毒性（重複暴露）',
    '急性毒性',
    '生殖毒性',
    '皮膚腐蝕／刺激',
    '呼吸致敏',
    '皮膚致敏',
    '嚴重眼損傷／刺激',
  ],
  en: [
    'Carcinogenicity',
    'Germ cell mutagenicity',
    'Specific target organ toxicity (repeated exposure)',
    'Acute toxicity',
    'Reproductive toxicity',
    'Skin corrosion/irritation',
    'Respiratory sensitization',
    'Skin sensitization',
    'Serious eye damage/irritation',
  ],
}

const emptyMappingForm: Tier1MappingRow = {
  h_code: '',
  ghs_category: '',
  health_endpoint: '',
  assigned_band: 'C',
  notes: '',
}

export function SettingsPage({ config, onChange, onExit }: Props) {
  return (
    <>
      <div hidden={!!onExit}>
        <SettingsEditor config={config} onChange={onChange} />
      </div>
      {onExit && <SettingsPractice language={config.settings.language} onExit={onExit} />}
    </>
  )
}

function SettingsPractice({ language, onExit }: { language: AppLanguage; onExit: () => void }) {
  const [config, setConfig] = useState(createBuiltinConfig)
  return (
    <SettingsEditor
      config={{ ...config, settings: { ...config.settings, language } }}
      onChange={setConfig}
      onExit={onExit}
    />
  )
}

function SettingsEditor({ config, onChange, onExit }: Props) {
  const lang: AppLanguage = config.settings.language === 'en' ? 'en' : 'zh-TW'
  const practice = !!onExit
  const fileRef = useRef<HTMLInputElement>(null)
  const [tab, setTab] = useState<SettingsTab>('mapping')
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)

  const [mappingForm, setMappingForm] = useState<Tier1MappingRow>(emptyMappingForm)
  const [customEndpoint, setCustomEndpoint] = useState(false)
  const [editingMappingIndex, setEditingMappingIndex] = useState<number | null>(null)
  const [mappingFilter, setMappingFilter] = useState('')

  const [stringDraft, setStringDraft] = useState('')
  const [editingStringIndex, setEditingStringIndex] = useState<number | null>(null)

  function persist(next: RuntimeConfig, okText: string) {
    const stamped: RuntimeConfig = {
      ...next,
      source: 'imported',
      importedAt: next.importedAt ?? new Date().toISOString(),
    }
    if (!practice) saveRuntimeConfig(stamped)
    onChange(stamped)
    setMessage({ type: 'ok', text: okText })
  }

  function exportConfig() {
    if (practice) return
    const bundle = toExportBundle(config)
    downloadJson(formatExportFilename(), bundle)
    setMessage({ type: 'ok', text: t(lang, 'settings.exported') })
  }

  async function importFile(file: File) {
    if (practice) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as unknown
      const validated = validateConfigBundle(parsed)
      if (!validated.ok) {
        setMessage({ type: 'error', text: `${t(lang, 'settings.importFail')}：${validated.error}` })
        return
      }

      const incoming = validated.value
      const ok = window.confirm(
        [
          t(lang, 'settings.confirmImport'),
          '',
          t(lang, 'settings.confirmImportCur', { v: config.policy.mappingVersion }),
          t(lang, 'settings.confirmImportNew', { v: incoming.policy.mappingVersion }),
          t(lang, 'settings.confirmImportRows', {
            from: String(config.data.tier1Mapping.length),
            to: String(incoming.data.tier1Mapping.length),
          }),
        ].join('\n'),
      )
      if (!ok) {
        setMessage({ type: 'ok', text: t(lang, 'settings.importCancel') })
        return
      }

      persist(
        {
          schemaVersion: incoming.schemaVersion,
          settings: incoming.settings,
          policy: incoming.policy,
          data: incoming.data,
          source: 'imported',
          importedAt: new Date().toISOString(),
        },
        t(lang, 'settings.importOk'),
      )
      setEditingMappingIndex(null)
      setEditingStringIndex(null)
    } catch {
      setMessage({ type: 'error', text: t(lang, 'settings.importJsonFail') })
    }
  }

  function restoreDefault() {
    const ok = window.confirm(t(lang, 'settings.confirmRestore'))
    if (!ok) return
    if (!practice) clearRuntimeConfig()
    const next = createBuiltinConfig()
    onChange(next)
    setEditingMappingIndex(null)
    setEditingStringIndex(null)
    setMessage({ type: 'ok', text: t(lang, 'settings.restored') })
  }

  function toggleLargeText() {
    persist(
      {
        ...config,
        settings: { ...config.settings, largeText: !config.settings.largeText },
      },
      config.settings.largeText ? t(lang, 'settings.largeOffOk') : t(lang, 'settings.largeOnOk'),
    )
  }

  function submitMapping(e: FormEvent) {
    e.preventDefault()
    const row: Tier1MappingRow = {
      h_code: mappingForm.h_code.trim(),
      ghs_category: mappingForm.ghs_category.trim(),
      health_endpoint: mappingForm.health_endpoint.trim(),
      assigned_band: mappingForm.assigned_band,
      notes: mappingForm.notes?.trim() || undefined,
    }
    if (!row.h_code || !row.ghs_category || !row.health_endpoint) {
      setMessage({ type: 'error', text: t(lang, 'settings.mappingFieldsRequired') })
      return
    }

    if (!isTier1MappingValid(row)) {
      setMessage({ type: 'error', text: t(lang, 'settings.invalidTier1Mapping') })
      return
    }

    const list = [...config.data.tier1Mapping]
    const dup = list.findIndex(
      (r, i) =>
        normalizeHKey(r.h_code) === normalizeHKey(row.h_code) &&
        i !== editingMappingIndex,
    )
    if (dup >= 0) {
      setMessage({
        type: 'error',
        text: t(lang, 'settings.hDup', { code: row.h_code, n: String(dup + 1) }),
      })
      return
    }

    if (editingMappingIndex == null) {
      list.push(row)
    } else {
      list[editingMappingIndex] = row
    }

    persist(
      {
        ...config,
        data: { ...config.data, tier1Mapping: list },
        policy: {
          ...config.policy,
          mappingVersion: `${config.policy.mappingVersion.replace(/-ui$/, '')}-ui`,
        },
      },
      editingMappingIndex == null
        ? t(lang, 'settings.mappingAdded')
        : t(lang, 'settings.mappingUpdated'),
    )
    setMappingForm(emptyMappingForm)
    setCustomEndpoint(false)
    setEditingMappingIndex(null)
  }

  function editMapping(index: number) {
    const row = config.data.tier1Mapping[index]
    if (!row) return
    setCustomEndpoint(false)
    setMappingForm({
      h_code: row.h_code,
      ghs_category: row.ghs_category,
      health_endpoint: row.health_endpoint,
      assigned_band: row.assigned_band,
      notes: typeof row.notes === 'string' ? row.notes : '',
    })
    setEditingMappingIndex(index)
    setTab('mapping')
  }

  function deleteMapping(index: number) {
    const row = config.data.tier1Mapping[index]
    if (!row) return
    if (!window.confirm(t(lang, 'settings.confirmDeleteMapping', { code: row.h_code }))) return
    const list = config.data.tier1Mapping.filter((_, i) => i !== index)
    persist(
      { ...config, data: { ...config.data, tier1Mapping: list } },
      t(lang, 'settings.mappingDeleted'),
    )
    if (editingMappingIndex === index) {
      setEditingMappingIndex(null)
      setMappingForm(emptyMappingForm)
      setCustomEndpoint(false)
    } else if (editingMappingIndex !== null && index < editingMappingIndex) {
      setEditingMappingIndex(editingMappingIndex - 1)
    }
  }

  function submitStringList(
    e: FormEvent,
    field: 'excludedHCodes' | 'pelTwCasList',
    label: string,
  ) {
    e.preventDefault()
    const value = stringDraft.trim()
    if (!value) {
      setMessage({ type: 'error', text: t(lang, 'settings.enterValue', { label }) })
      return
    }
    const list = [...config.data[field]]
    const normalize = field === 'excludedHCodes' ? normalizeHKey : normalizeCas
    const key = normalize(value)
    const dup = list.findIndex(
      (s, i) => normalize(s) === key && i !== editingStringIndex,
    )
    if (dup >= 0) {
      setMessage({ type: 'error', text: t(lang, 'settings.alreadyExists', { value }) })
      return
    }
    if (editingStringIndex == null) list.push(value)
    else list[editingStringIndex] = value

    const policyKey =
      field === 'excludedHCodes' ? 'excludedCodesVersion' : 'pelTwCasVersion'
    persist(
      {
        ...config,
        data: { ...config.data, [field]: list },
        policy: {
          ...config.policy,
          [policyKey]: `${String(config.policy[policyKey]).replace(/-ui$/, '')}-ui`,
        },
      },
      editingStringIndex == null
        ? t(lang, 'settings.itemAdded', { label })
        : t(lang, 'settings.itemUpdated', { label }),
    )
    setStringDraft('')
    setEditingStringIndex(null)
  }

  function deleteString(field: 'excludedHCodes' | 'pelTwCasList', index: number) {
    const value = config.data[field][index]
    if (!window.confirm(t(lang, 'settings.confirmDeleteItem', { value: value ?? '' }))) return
    const list = config.data[field].filter((_, i) => i !== index)
    persist(
      { ...config, data: { ...config.data, [field]: list } },
      t(lang, 'settings.itemDeleted'),
    )
    if (editingStringIndex === index) {
      setEditingStringIndex(null)
      setStringDraft('')
    } else if (editingStringIndex !== null && index < editingStringIndex) {
      setEditingStringIndex(editingStringIndex - 1)
    }
  }

  const filteredMapping = config.data.tier1Mapping
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => {
      const q = mappingFilter.trim().toUpperCase()
      if (!q) return true
      return (
        row.h_code.toUpperCase().includes(q) ||
        row.ghs_category.toUpperCase().includes(q) ||
        row.health_endpoint.includes(mappingFilter.trim()) ||
        row.assigned_band.includes(q)
      )
    })

  const tabs: Array<{ id: SettingsTab; label: string }> = [
    { id: 'mapping', label: t(lang, 'settings.tab.mapping') },
    { id: 'excluded', label: t(lang, 'settings.tab.excluded') },
    { id: 'pel', label: t(lang, 'settings.tab.pel') },
    { id: 'meta', label: t(lang, 'settings.tab.meta') },
    { id: 'files', label: t(lang, 'settings.tab.files') },
  ]

  function selectTab(nextTab: SettingsTab) {
    setTab(nextTab)
    setEditingStringIndex(null)
    setStringDraft('')
    setMessage(null)
  }

  const tutorialStep = tutorialTabs.indexOf(tab)
  const endpoints = ENDPOINT_SUGGESTIONS[lang]
  const isCustomEndpoint = customEndpoint ||
    (!!mappingForm.health_endpoint && !endpoints.includes(mappingForm.health_endpoint))
  const endpointSelection = isCustomEndpoint
    ? [CUSTOM_ENDPOINT]
    : mappingForm.health_endpoint ? [mappingForm.health_endpoint] : []

  return (
    <div data-tutorial-step={practice ? tutorialStep : undefined}>
      {onExit && (
        <TutorialPanel
          lang={lang}
          kind="settings"
          step={tutorialStep}
          ready
          onBack={() => selectTab(tutorialTabs[tutorialStep - 1])}
          onNext={tab === 'files' ? onExit : () => selectTab(tutorialTabs[tutorialStep + 1])}
          onExit={onExit}
        />
      )}
    <section className="panel">
      <h2>{t(lang, 'settings.title')}</h2>
      <p className="lede">{t(lang, 'settings.lede')}</p>

      <div className="meta-row">
        <span>
          {t(lang, 'settings.source')}：
          {config.source === 'builtin' ? t(lang, 'settings.builtin') : t(lang, 'settings.local')}
        </span>
        <span>
          {t(lang, 'settings.mappingCount')}：{config.data.tier1Mapping.length}
        </span>
        <span>
          {t(lang, 'settings.excludeCount')}：{config.data.excludedHCodes.length}
        </span>
        <span>
          {t(lang, 'settings.pelCount')}：{config.data.pelTwCasList.length}
        </span>
      </div>

      {config.data.tier1Mapping.length < DEMO_MAPPING_HINT_THRESHOLD ? (
        <div className="toast" style={{ marginTop: 12 }}>
          {t(lang, 'settings.sparse')}
        </div>
      ) : null}

      <div className="settings-tabs" role="tablist" aria-label={t(lang, 'settings.title')}>
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? 'active' : ''}
            onClick={() => selectTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {message ? <div className={`toast ${message.type}`}>{message.text}</div> : null}

      {tab === 'files' ? (
        <div className="settings-section">
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={practice} onClick={() => fileRef.current?.click()}>
              {t(lang, 'settings.import')}
            </button>
            <button type="button" className="btn btn-secondary" disabled={practice} onClick={exportConfig}>
              {t(lang, 'settings.export')}
            </button>
            <button type="button" className="btn btn-danger" onClick={restoreDefault}>
              {t(lang, 'settings.restore')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={toggleLargeText}>
              {config.settings.largeText ? t(lang, 'settings.largeOff') : t(lang, 'settings.largeOn')}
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
          <p className="footer-note">{t(lang, 'settings.loadOrder')}</p>
        </div>
      ) : null}

      {tab === 'mapping' ? (
        <div className="settings-section">
          <form className="crud-form" onSubmit={submitMapping}>
            <h3>
              {editingMappingIndex == null
                ? t(lang, 'settings.addMapping')
                : t(lang, 'settings.editMapping', { n: String(editingMappingIndex + 1) })}
            </h3>
            <div className="grid two mapping-fields">
              <label className="field">
                {t(lang, 'settings.hOption')}
                <input
                  value={mappingForm.h_code}
                  onChange={(e) => setMappingForm({ ...mappingForm, h_code: e.target.value })}
                  placeholder={t(lang, 'settings.hOptionPh')}
                  autoComplete="off"
                />
              </label>
              <div className="field">
                <span>Band</span>
                <HMultiSelect
                  single
                  ariaLabel="Band"
                  options={BANDS}
                  value={[mappingForm.assigned_band]}
                  onChange={([band]) => setMappingForm({ ...mappingForm, assigned_band: band as Band })}
                />
              </div>
              <label className="field">
                {t(lang, 'settings.ghs')}
                <input
                  value={mappingForm.ghs_category}
                  onChange={(e) => setMappingForm({ ...mappingForm, ghs_category: e.target.value })}
                  placeholder={t(lang, 'settings.ghsPh')}
                  autoComplete="off"
                />
              </label>
              <div className="field">
                <span>{t(lang, 'settings.healthEndpoint')}</span>
                <HMultiSelect
                  single
                  ariaLabel={t(lang, 'settings.healthEndpoint')}
                  pickPlaceholder={t(lang, 'settings.chooseEndpoint')}
                  options={[...endpoints, CUSTOM_ENDPOINT]}
                  optionLabels={{ [CUSTOM_ENDPOINT]: t(lang, 'settings.customEndpoint') }}
                  value={endpointSelection}
                  onChange={([endpoint]) => {
                    const custom = endpoint === CUSTOM_ENDPOINT
                    setCustomEndpoint(custom)
                    setMappingForm({
                      ...mappingForm,
                      health_endpoint: custom ? (isCustomEndpoint ? mappingForm.health_endpoint : '') : endpoint,
                    })
                  }}
                />
              </div>
              {isCustomEndpoint && (
                <label className="field" style={{ gridColumn: '1 / -1' }}>
                  {t(lang, 'settings.customEndpoint')}
                  <input
                    value={mappingForm.health_endpoint}
                    onChange={(e) => setMappingForm({ ...mappingForm, health_endpoint: e.target.value })}
                    placeholder={t(lang, 'settings.healthEndpointPh')}
                    autoComplete="off"
                  />
                </label>
              )}
              <label className="field" style={{ gridColumn: '1 / -1' }}>
                {t(lang, 'settings.notes')}
                <input
                  value={mappingForm.notes ?? ''}
                  onChange={(e) => setMappingForm({ ...mappingForm, notes: e.target.value })}
                  autoComplete="off"
                />
              </label>
            </div>
            <div className="actions">
              <button type="submit" className="btn btn-primary">
                {editingMappingIndex == null ? t(lang, 'add') : t(lang, 'save')}
              </button>
              {editingMappingIndex != null ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingMappingIndex(null)
                    setMappingForm(emptyMappingForm)
                    setCustomEndpoint(false)
                  }}
                >
                  {t(lang, 'settings.cancelEdit')}
                </button>
              ) : null}
            </div>
          </form>

          <label className="field" style={{ marginTop: 16 }}>
            {t(lang, 'settings.searchMapping')}
            <input
              value={mappingFilter}
              onChange={(e) => setMappingFilter(e.target.value)}
              placeholder={t(lang, 'settings.searchPh')}
              autoComplete="off"
            />
          </label>

          <div className="table-scroll" style={{ marginTop: 12 }}>
            <table className="data crud-table mapping-table" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader">{t(lang, 'settings.colH')}</th>
                  <th role="columnheader">Band</th>
                  <th role="columnheader">GHS</th>
                  <th role="columnheader">{t(lang, 'settings.colEndpoint')}</th>
                  <th role="columnheader" />
                </tr>
              </thead>
              <tbody role="rowgroup">
                {filteredMapping.length === 0 ? (
                  <tr role="row">
                    <td role="cell" colSpan={5}>{t(lang, 'settings.noData')}</td>
                  </tr>
                ) : (
                  filteredMapping.map(({ row, index }) => (
                    <tr key={`${row.h_code}-${index}`} role="row" className="mapping-data-row">
                      <td role="cell" className="mapping-code">{row.h_code}</td>
                      <td role="cell" className="mapping-band">
                        <span className="pill">{row.assigned_band}</span>
                      </td>
                      <td role="cell" className="mapping-category">{row.ghs_category}</td>
                      <td role="cell" className="mapping-endpoint">{row.health_endpoint}</td>
                      <td role="cell" className="crud-actions">
                        <button type="button" className="btn-link" onClick={() => editMapping(index)}>
                          {t(lang, 'edit')}
                        </button>
                        <button
                          type="button"
                          className="btn-link danger"
                          onClick={() => deleteMapping(index)}
                        >
                          {t(lang, 'delete')}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === 'excluded' ? (
        <StringCrudSection
          lang={lang}
          title={t(lang, 'settings.excludedTitle')}
          hint={t(lang, 'settings.excludedHint')}
          items={config.data.excludedHCodes}
          draft={stringDraft}
          editingIndex={editingStringIndex}
          placeholder={t(lang, 'settings.excludedPh')}
          onDraftChange={setStringDraft}
          onEdit={(i) => {
            setEditingStringIndex(i)
            setStringDraft(config.data.excludedHCodes[i] ?? '')
          }}
          onCancel={() => {
            setEditingStringIndex(null)
            setStringDraft('')
          }}
          onSubmit={(e) => submitStringList(e, 'excludedHCodes', t(lang, 'settings.excludedLabel'))}
          onDelete={(i) => deleteString('excludedHCodes', i)}
        />
      ) : null}

      {tab === 'pel' ? (
        <StringCrudSection
          lang={lang}
          title={t(lang, 'settings.pelTitle')}
          hint={t(lang, 'settings.pelHint')}
          items={config.data.pelTwCasList}
          draft={stringDraft}
          editingIndex={editingStringIndex}
          placeholder={t(lang, 'settings.pelPh')}
          onDraftChange={setStringDraft}
          onEdit={(i) => {
            setEditingStringIndex(i)
            setStringDraft(config.data.pelTwCasList[i] ?? '')
          }}
          onCancel={() => {
            setEditingStringIndex(null)
            setStringDraft('')
          }}
          onSubmit={(e) => submitStringList(e, 'pelTwCasList', t(lang, 'settings.pelLabel'))}
          onDelete={(i) => deleteString('pelTwCasList', i)}
        />
      ) : null}

      {tab === 'meta' ? (
        <div className="settings-section">
          <form
            className="crud-form"
            onSubmit={(e) => {
              e.preventDefault()
              const fd = new FormData(e.currentTarget)
              persist(
                {
                  ...config,
                  policy: {
                    mappingVersion: String(fd.get('mappingVersion') ?? '').trim() || config.policy.mappingVersion,
                    excludedCodesVersion:
                      String(fd.get('excludedCodesVersion') ?? '').trim() ||
                      config.policy.excludedCodesVersion,
                    pelTwCasVersion:
                      String(fd.get('pelTwCasVersion') ?? '').trim() || config.policy.pelTwCasVersion,
                  },
                },
                t(lang, 'settings.versionUpdated'),
              )
            }}
          >
            <div className="grid two">
              <label className="field">
                mappingVersion
                <input name="mappingVersion" defaultValue={config.policy.mappingVersion} />
              </label>
              <label className="field">
                excludedCodesVersion
                <input
                  name="excludedCodesVersion"
                  defaultValue={config.policy.excludedCodesVersion}
                />
              </label>
              <label className="field">
                pelTwCasVersion
                <input name="pelTwCasVersion" defaultValue={config.policy.pelTwCasVersion} />
              </label>
              <label className="field">
                {t(lang, 'settings.schemaReadonly')}
                <input value={config.schemaVersion} readOnly />
              </label>
            </div>
            <div className="actions">
              <button type="submit" className="btn btn-primary">
                {t(lang, 'settings.saveVersions')}
              </button>
            </div>
          </form>
          <p className="footer-note">
            {t(lang, 'settings.lastImport', { time: config.importedAt ?? '—' })}
          </p>
        </div>
      ) : null}
    </section>
    </div>
  )
}

function StringCrudSection(props: {
  lang: AppLanguage
  title: string
  hint: string
  items: string[]
  draft: string
  editingIndex: number | null
  placeholder: string
  onDraftChange: (v: string) => void
  onEdit: (index: number) => void
  onCancel: () => void
  onSubmit: (e: FormEvent) => void
  onDelete: (index: number) => void
}) {
  const L = props.lang
  return (
    <div className="settings-section">
      <p className="footer-note" style={{ marginTop: 0 }}>
        {props.hint}
      </p>
      <form className="crud-form" onSubmit={props.onSubmit}>
        <h3>
          {props.editingIndex == null
            ? t(L, 'settings.addWithTitle', { title: props.title })
            : t(L, 'settings.editN', { n: String(props.editingIndex + 1) })}
        </h3>
        <label className="field">
          {t(L, 'settings.value')}
          <input
            value={props.draft}
            onChange={(e) => props.onDraftChange(e.target.value)}
            placeholder={props.placeholder}
            autoComplete="off"
          />
        </label>
        <div className="actions">
          <button type="submit" className="btn btn-primary">
            {props.editingIndex == null ? t(L, 'add') : t(L, 'save')}
          </button>
          {props.editingIndex != null ? (
            <button type="button" className="btn btn-secondary" onClick={props.onCancel}>
              {t(L, 'settings.cancelEdit')}
            </button>
          ) : null}
        </div>
      </form>

      <div className="table-scroll" style={{ marginTop: 12 }}>
        <table className="data crud-table">
          <thead>
            <tr>
              <th>#</th>
              <th>{t(L, 'settings.value')}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {props.items.length === 0 ? (
              <tr>
                <td colSpan={3}>{t(L, 'settings.noData')}</td>
              </tr>
            ) : (
              props.items.map((item, index) => (
                <tr key={`${item}-${index}`}>
                  <td>{index + 1}</td>
                  <td>{item}</td>
                  <td className="crud-actions">
                    <button type="button" className="btn-link" onClick={() => props.onEdit(index)}>
                      {t(L, 'edit')}
                    </button>
                    <button
                      type="button"
                      className="btn-link danger"
                      onClick={() => props.onDelete(index)}
                    >
                      {t(L, 'delete')}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
