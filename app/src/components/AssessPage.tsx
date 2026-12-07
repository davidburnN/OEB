import { useEffect, useId, useMemo, useRef, useState, type FormEvent, Fragment } from 'react'
import type { AssessmentInput, AssessmentResult, OelCheck, PhysicalForm, RuntimeConfig } from '../types'
import { DEFAULT_POLICY_DATA, GESTIS_URL, NIOSH_TIER2_URL, PEL_TW_URL, listSelectableHCodes } from '../data/defaults'
import { evaluateTier1 } from '../engine/tier1'
import { printAssessmentReport, printBatchReport } from '../lib/pdf'
import { parseHText } from '../lib/hText'
import sampleCases from '../fixtures/tier1-cases.json'
import type { AppLanguage } from '../i18n/messages'
import { t } from '../i18n/messages'
import { HMultiSelect } from './HMultiSelect'
import { TutorialPanel } from './TutorialPanel'

interface Props {
  config: RuntimeConfig
}

interface RowDraft {
  id: string
  item_no: string
  substance_name: string
  cas_rn: string
  h_statements: string[]
  physical_form?: PhysicalForm
  oel_check?: OelCheck
  oel_source?: string
  ghs_source?: string
}

interface RowOutcome {
  input: AssessmentInput
  result: AssessmentResult
  error?: string
}

function newRow(partial?: Partial<RowDraft>): RowDraft {
  return {
    id: crypto.randomUUID(),
    item_no: '',
    substance_name: '',
    cas_rn: '',
    h_statements: [],
    ...partial,
  }
}

function isRowTouched(row: RowDraft): boolean {
  return Boolean(
    row.item_no.trim() ||
      row.substance_name.trim() ||
      row.cas_rn.trim() ||
      row.h_statements.length > 0 || row.physical_form ||
      (row.oel_check && row.oel_check !== 'unchecked') ||
      row.oel_source?.trim() ||
      row.ghs_source?.trim(),
  )
}

/** Assign sequential item numbers for blank rows (1, 2, 3…). Custom values kept. */
function assignAutoItemNos(rows: RowDraft[]): Array<{ row: RowDraft; item_no: string }> {
  let auto = 1
  return rows.map((row) => {
    const custom = row.item_no.trim()
    if (custom) return { row, item_no: custom }
    const item_no = String(auto)
    auto += 1
    return { row, item_no }
  })
}

function toInput(row: RowDraft, item_no: string): AssessmentInput {
  return {
    item_no,
    substance_name: row.substance_name.trim(),
    cas_rn: row.cas_rn.trim(),
    h_statements: row.h_statements,
    physical_form: row.physical_form,
    oel_check: row.oel_check ?? 'unchecked',
    oel_source: row.oel_source?.trim(),
    ghs_source: row.ghs_source?.trim(),
  }
}

function displayHCodes(codes: string[], lang: AppLanguage): string {
  if (codes.length === 0) return lang === 'en' ? '(empty)' : '（空）'
  return codes.map((c) => (c === '無' ? t(lang, 'assess.hNone') : c)).join('; ')
}

export function AssessPage({ config, onExit }: Props & { onExit?: () => void }) {
  return (
    <>
      <div hidden={!!onExit}>
        <BatchAssessment config={config} />
      </div>
      {onExit && <BatchAssessment config={config} onExit={onExit} />}
    </>
  )
}

function BatchAssessment({ config, onExit }: Props & {
  onExit?: () => void
}) {
  const lang: AppLanguage = config.settings.language === 'en' ? 'en' : 'zh-TW'
  const practice = !!onExit
  const data = practice ? DEFAULT_POLICY_DATA : config.data
  const [rows, setRows] = useState<RowDraft[]>(() => practice
    ? [newRow({ substance_name: t(lang, 'assess.practiceSubstance'), cas_rn: '0000-00-0' })]
    : [newRow(), newRow(), newRow()])
  const [tutorialStep, setTutorialStep] = useState(0)
  const tutorialRoot = useRef<HTMLDivElement>(null)
  const id = useId()
  const [outcomes, setOutcomes] = useState<RowOutcome[] | null>(null)
  const [assessmentRun, setAssessmentRun] = useState(0)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState('')
  const [pdfBusy, setPdfBusy] = useState(false)
  const sourceDialog = useRef<HTMLDialogElement>(null)
  const [sourceRowId, setSourceRowId] = useState<string | null>(null)
  const sourceRow = rows.find((row) => row.id === sourceRowId)

  useEffect(() => {
    if (!practice) return
    const target = [
      '.batch-field-name',
      '.batch-field-oel',
      '.batch-field-form',
      outcomes ? '.batch-result-toggle' : '.batch-form [type="submit"]',
    ][tutorialStep]
    tutorialRoot.current?.querySelector(target)?.scrollIntoView({ block: 'center' })
  }, [practice, tutorialStep, outcomes])

  useEffect(() => {
    const dialog = sourceDialog.current
    if (sourceRowId && dialog && !dialog.open) dialog.showModal()
  }, [sourceRowId])

  const hOptions = useMemo(
    () => listSelectableHCodes(data.tier1Mapping, data.excludedHCodes),
    [data],
  )

  function updateRow(id: string, patch: Partial<RowDraft>) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
    if (practice && outcomes) {
      setOutcomes(null)
      setExpandedId(null)
    }
  }

  function addRow() {
    setRows((prev) => [...prev, newRow()])
  }

  function removeRow(id: string) {
    setRows((prev) => (prev.length <= 1 ? prev : prev.filter((r) => r.id !== id)))
  }

  function loadSamples() {
    setRows(
      sampleCases.map((c) =>
        newRow({
          item_no: c.id,
          substance_name: c.substance_name,
          cas_rn: c.cas_rn,
          h_statements: [...c.h_statements],
        }),
      ),
    )
    setOutcomes(null)
    setError('')
  }

  function applyPaste() {
    const lines = pasteText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
    if (lines.length === 0) {
      setError(t(lang, 'assess.pasteEmpty'))
      return
    }

    const parsed: RowDraft[] = []
    for (const line of lines) {
      const parts = line.includes('\t')
        ? line.split('\t')
        : line.split('|').map((p) => p.trim())
      if (parts.length < 3) {
        setError(t(lang, 'assess.pasteBad', { line: line.slice(0, 40) }))
        return
      }
      parsed.push(
        newRow({
          item_no: parts[0] ?? '',
          substance_name: parts[1] ?? '',
          cas_rn: parts[2] ?? '',
          h_statements: parseHText(parts.slice(3).join('|')),
        }),
      )
    }
    setRows(parsed)
    setOutcomes(null)
    setPasteOpen(false)
    setPasteText('')
    setError('')
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (practice && !practiceCanAssess) return
    setError('')
    setOutcomes(null)
    setExpandedId(null)

    const filled = rows.filter(isRowTouched)
    if (filled.length === 0) {
      setError(t(lang, 'assess.needOne'))
      return
    }

    const numbered = assignAutoItemNos(filled)
    setRows((prev) =>
      prev.map((r) => {
        const hit = numbered.find((n) => n.row.id === r.id)
        return hit && !r.item_no.trim() ? { ...r, item_no: hit.item_no } : r
      }),
    )

    const next: RowOutcome[] = []
    for (const { row, item_no } of numbered) {
      const input = toInput(row, item_no)
      if (!input.substance_name || !input.cas_rn) {
        next.push({
          input,
          result: {
            result_type: 'missing_h',
            message: t(lang, 'assess.needNameCas'),
            endpoint_breakdown: [],
            excluded_codes: [],
            show_pel_link: false,
            show_gestis_link: false,
            created_at: new Date().toISOString(),
          },
          error: t(lang, 'assess.needNameCas'),
        })
        continue
      }
      next.push({ input, result: evaluateTier1(input, data, lang) })
    }

    setOutcomes(next)
    setAssessmentRun((run) => run + 1)
  }

  function reset() {
    setRows([newRow(), newRow(), newRow()])
    setOutcomes(null)
    setError('')
    setExpandedId(null)
  }

  async function exportPdf(action: () => Promise<void>): Promise<void> {
    if (pdfBusy) return
    setPdfBusy(true)
    setError('')
    try {
      await action()
    } catch {
      setError(t(lang, 'assess.pdfFail'))
    } finally {
      setPdfBusy(false)
    }
  }

  const filledCount = rows.filter(isRowTouched).length
  const requiredMark = <span className="batch-required-mark" aria-hidden="true">*</span>
  const practiceRow = rows[0]
  const checkedOel = practiceRow.oel_check === 'none_found'
  const selectedHazard = practiceRow.physical_form === 'vapor' &&
    practiceRow.h_statements.length === 1 && practiceRow.h_statements[0] === 'H332'
  const practiceCanAssess = tutorialStep === 3 && checkedOel && selectedHazard
  const tutorialReady = [
    true,
    checkedOel,
    checkedOel && selectedHazard,
    outcomes?.[0]?.result.tier1_band === 'C' && expandedId !== null,
  ][tutorialStep] === true
  const formLabels = {
    unspecified: t(lang, 'assess.formUnknown'),
    particulate: t(lang, 'assess.particulate'),
    vapor: t(lang, 'assess.vapor'),
  }
  const oelLabels = {
    unchecked: t(lang, 'assess.oel.unchecked'),
    none_found: t(lang, 'assess.oel.none_found'),
    found: t(lang, 'assess.oel.found'),
  }

  return (
    <div ref={tutorialRoot} data-tutorial-step={practice ? tutorialStep : undefined}>
      {onExit && (
        <TutorialPanel
          lang={lang}
          step={tutorialStep}
          ready={tutorialReady}
          onBack={() => setTutorialStep((step) => step - 1)}
          onNext={tutorialStep === 3 ? onExit : () => setTutorialStep((step) => step + 1)}
          onExit={onExit}
        />
      )}
      <section className="panel">
        <h2>{t(lang, 'assess.title')}</h2>
        <p className="lede">{t(lang, 'assess.lede')}</p>

        <form className="batch-form" onSubmit={onSubmit}>
          <div className="table-scroll">
            <table className="batch-table" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader" className="batch-col-item">{t(lang, 'assess.itemNo')}</th>
                  <th role="columnheader">{t(lang, 'assess.name')}{requiredMark}</th>
                  <th role="columnheader" className="batch-col-cas">{t(lang, 'assess.cas')}{requiredMark}</th>
                  <th role="columnheader" className="batch-col-oel">OEL</th>
                  <th role="columnheader" className="batch-col-form">{t(lang, 'assess.form')}</th>
                  <th role="columnheader" className="batch-col-h">{t(lang, 'assess.hMulti')}</th>
                  <th role="columnheader" className="batch-col-delete" />
                </tr>
              </thead>
              {rows.map((row, idx) => (
                <tbody role="rowgroup" key={row.id}>
                  <tr role="row" className="batch-primary-row">
                    <td role="cell" className="batch-field-item">
                      <span className="batch-mobile-label" aria-hidden="true">{t(lang, 'assess.itemNo')}</span>
                      <input
                        type="text"
                        value={row.item_no}
                        onChange={(e) => updateRow(row.id, { item_no: e.target.value })}
                        placeholder={t(lang, 'assess.auto')}
                        aria-label={`${t(lang, 'assess.itemNoOptional')} ${idx + 1}`}
                        autoComplete="off"
                      />
                    </td>
                    <td role="cell" className="batch-field-name">
                      <span className="batch-mobile-label" aria-hidden="true">{t(lang, 'assess.name')}{requiredMark}</span>
                      <input
                        type="text"
                        value={row.substance_name}
                        readOnly={practice}
                        onChange={(e) => updateRow(row.id, { substance_name: e.target.value })}
                        placeholder={t(lang, 'assess.namePh')}
                        aria-label={`${t(lang, 'assess.name')} ${idx + 1}`}
                        aria-required={!practice}
                        autoComplete="off"
                      />
                    </td>
                    <td role="cell" className="batch-field-cas">
                      <span className="batch-mobile-label" aria-hidden="true">{t(lang, 'assess.cas')}{requiredMark}</span>
                      <input
                        type="text"
                        value={row.cas_rn}
                        readOnly={practice}
                        onChange={(e) => updateRow(row.id, { cas_rn: e.target.value })}
                        aria-label={`${t(lang, 'assess.cas')} ${idx + 1}`}
                        aria-required={!practice}
                        autoComplete="off"
                      />
                    </td>
                    <td role="cell" className="batch-field-oel">
                      <span className="batch-mobile-label" aria-hidden="true">OEL</span>
                      <button
                        type="button"
                        className="batch-oel-trigger h-multi-trigger"
                        aria-haspopup="dialog"
                        onClick={() => setSourceRowId(row.id)}
                      >
                        <span>{oelLabels[row.oel_check ?? 'unchecked']}</span>
                      </button>
                    </td>
                    <td role="cell" className="batch-field-form">
                      <span className="batch-mobile-label" aria-hidden="true">{t(lang, 'assess.form')}</span>
                      <HMultiSelect
                        single
                        ariaLabel={`${t(lang, 'assess.form')} ${idx + 1}`}
                        options={Object.keys(formLabels)}
                        optionLabels={formLabels}
                        value={[row.physical_form ?? 'unspecified']}
                        onChange={([form]) => updateRow(row.id, {
                          physical_form: form === 'particulate' || form === 'vapor' ? form : undefined,
                        })}
                      />
                    </td>
                    <td role="cell" className="batch-field-h">
                      <span className="batch-mobile-label" aria-hidden="true">{t(lang, 'assess.hMulti')}</span>
                      <HMultiSelect
                        value={row.h_statements}
                        options={hOptions}
                        onChange={(h_statements) => updateRow(row.id, { h_statements })}
                        ariaLabel={`${t(lang, 'assess.hMulti')} ${idx + 1}`}
                        pickPlaceholder={t(lang, 'assess.hPick')}
                        noneLabel={t(lang, 'assess.hNone')}
                        doneLabel={t(lang, 'done')}
                        clearLabel={t(lang, 'clear')}
                      />
                    </td>
                    <td role="cell" className="batch-field-delete">
                      <button
                        type="button"
                        className="btn-icon"
                        disabled={rows.length === 1}
                        onClick={() => removeRow(row.id)}
                        aria-label={t(lang, 'delete')}
                        title={t(lang, 'delete')}
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                </tbody>
              ))}
            </table>
          </div>

          {error ? <div className="toast error">{error}</div> : null}

          <div className="actions">
            <button type="submit" className="btn btn-primary" disabled={practice && !practiceCanAssess}>
              {t(lang, 'assess.run')}（{filledCount}）
            </button>
            {!practice && <button type="button" className="btn btn-secondary" onClick={addRow}>
              {t(lang, 'assess.addRow')}
            </button>}
            {!practice && <button type="button" className="btn btn-secondary" onClick={() => setPasteOpen((v) => !v)}>
              {pasteOpen ? t(lang, 'assess.pasteClose') : t(lang, 'assess.paste')}
            </button>}
            {!practice && <button type="button" className="btn btn-secondary" onClick={loadSamples}>
              {t(lang, 'assess.loadSamples')}
            </button>}
            {!practice && <button type="button" className="btn btn-secondary" onClick={reset}>
              {t(lang, 'assess.clear')}
            </button>}
          </div>
        </form>

        <dialog
          ref={sourceDialog}
          className="batch-source-dialog"
          aria-labelledby={`${id}-source-title`}
          onClose={() => setSourceRowId(null)}
          onClick={(e) => {
            const dialog = e.currentTarget
            if (e.target !== dialog) return
            const bounds = dialog.getBoundingClientRect()
            if (e.clientX < bounds.left || e.clientX > bounds.right ||
                e.clientY < bounds.top || e.clientY > bounds.bottom) {
              dialog.close()
            }
          }}
        >
          {sourceRow && (
            <>
              <h3 id={`${id}-source-title`}>{t(lang, 'assess.sources')}</h3>
              {sourceRow.substance_name && <p>{sourceRow.substance_name}</p>}
              <div className="batch-source-fields">
                <div>
                  <span className="batch-source-label">{t(lang, 'assess.oelCheck')}</span>
                  <HMultiSelect
                    single
                    ariaLabel={t(lang, 'assess.oelCheck')}
                    options={Object.keys(oelLabels)}
                    optionLabels={oelLabels}
                    value={[sourceRow.oel_check ?? 'unchecked']}
                    onChange={([check]) => updateRow(sourceRow.id, { oel_check: check as OelCheck })}
                  />
                </div>
                <label className="field">
                  {t(lang, 'assess.oelSource')}
                  <input
                    value={sourceRow.oel_source ?? ''}
                    onChange={(e) => updateRow(sourceRow.id, { oel_source: e.target.value })}
                  />
                </label>
                <label className="field">
                  {t(lang, 'assess.ghsSource')}
                  <input
                    value={sourceRow.ghs_source ?? ''}
                    onChange={(e) => updateRow(sourceRow.id, { ghs_source: e.target.value })}
                  />
                </label>
              </div>
              <form method="dialog" className="actions">
                <button className="btn btn-primary">{t(lang, 'done')}</button>
              </form>
            </>
          )}
        </dialog>

        {pasteOpen ? (
          <div style={{ marginTop: 14 }}>
            <label className="field">
              {t(lang, 'assess.pasteHelp')}
              <textarea
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                rows={6}
                placeholder={'C0010\t次亞磷酸\t6303-21-5\tH314;H318\nC0011\t草酸二乙酯\t95-92-1\tH302;H319'}
                style={{
                  font: 'inherit',
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  background: '#fffdf8',
                  resize: 'vertical',
                }}
              />
            </label>
            <div className="actions">
              <button type="button" className="btn btn-primary" onClick={applyPaste}>
                {t(lang, 'assess.applyPaste')}
              </button>
            </div>
          </div>
        ) : null}
      </section>

      {outcomes ? (
        <section className="panel" id={practice ? 'tutorial-result-panel' : 'result-panel'} key={assessmentRun}>
          <h2>
            {t(lang, 'assess.results')}（{outcomes.length}）
          </h2>
          <p className="lede">{t(lang, 'assess.resultsLede')}</p>

          <div className="table-scroll">
            <table className="data batch-results" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader">{t(lang, 'assess.colItem')}</th>
                  <th role="columnheader">{t(lang, 'assess.colName')}</th>
                  <th role="columnheader">{t(lang, 'assess.colCas')}</th>
                  <th role="columnheader">{t(lang, 'assess.colResult')}</th>
                  <th role="columnheader">{t(lang, 'assess.colBand')}</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {outcomes.map((o, i) => {
                  const key = `${o.input.item_no}-${i}`
                  const open = expandedId === key
                  return (
                    <Fragment key={key}>
                      <tr role="row"
                        className={`result-row ${o.error ? 'is-error' : ''}`}
                        onClick={() => setExpandedId(open ? null : key)}
                      >
                        <td role="cell" className="batch-result-item"><span className="batch-mobile-label" aria-hidden="true">{t(lang, 'assess.colItem')}</span>{o.input.item_no || '—'}</td>
                        <td role="cell" className="batch-result-name">
                          <button
                            type="button"
                            className="batch-result-toggle"
                            aria-expanded={open}
                            aria-controls={open ? `${id}-detail-${i}` : undefined}
                            onClick={(e) => {
                              e.stopPropagation()
                              setExpandedId(open ? null : key)
                            }}
                          >
                            {o.input.substance_name || '—'}
                            <span aria-hidden="true">{open ? '▴' : '▾'}</span>
                          </button>
                        </td>
                        <td role="cell" className="batch-result-cas"><span className="batch-mobile-label" aria-hidden="true">{t(lang, 'assess.colCas')}</span>{o.input.cas_rn || '—'}</td>
                        <td role="cell" className="batch-result-summary">
                          {o.result.message}
                          {o.result.result_type === 'band' && o.input.oel_check === 'unchecked' && (
                            <p>{t(lang, 'assess.oelPending')}</p>
                          )}
                          {!!o.result.unmapped_codes?.length && (
                            <p>{t(lang, 'assess.unmapped', { codes: o.result.unmapped_codes.join(', ') })}</p>
                          )}
                        </td>
                        <td role="cell" className="batch-result-band">
                          {o.result.tier1_band ? (
                            <span className="pill">{o.result.tier1_band}</span>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                      {open ? (
                        <tr role="row" className="detail-row" id={`${id}-detail-${i}`}>
                          <td role="cell" colSpan={5}>
                            {o.result.band_display ? <p>{o.result.band_display}</p> : null}
                            <p>{t(lang, 'assess.oelCheck')} · {
                              t(lang, `assess.oel.${o.result.result_type === 'pel_reference' ? 'found' : o.input.oel_check ?? 'unchecked'}`)
                            }</p>
                            <p>{t(lang, 'assess.oelSource')} · {
                              o.result.result_type === 'pel_reference' ? t(lang, 'assess.pelLink') : o.input.oel_source || '—'
                            }</p>
                            <p>{t(lang, 'assess.ghsSource')} · {o.input.ghs_source || '—'}</p>
                            <p className="footer-note" style={{ marginTop: 0 }}>
                              {t(lang, 'assess.hPrefix')}
                              {displayHCodes(o.input.h_statements, lang)}
                            </p>
                            {o.result.endpoint_breakdown.length > 0 ? (
                              <div className="table-scroll">
                                <table className="data">
                                  <thead>
                                    <tr>
                                      <th>H-code</th>
                                      <th>{t(lang, 'assess.endpoint')}</th>
                                      <th>GHS</th>
                                      <th>Band</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {o.result.endpoint_breakdown.map((row) => (
                                      <tr key={`${row.h_code}-${row.health_endpoint}`}>
                                        <td>{row.h_code}</td>
                                        <td>{row.health_endpoint}</td>
                                        <td>{row.ghs_category}</td>
                                        <td>{row.assigned_band}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ) : null}
                            {o.result.excluded_codes.length > 0 ? (
                              <ul className="method-list">
                                {o.result.excluded_codes.map((ex) => (
                                  <li key={ex.code}>
                                    <strong>{ex.code}</strong> — {ex.reason}
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                            {o.result.tier2_guidance && <p>{o.result.tier2_guidance}</p>}
                            <ul className="method-list">
                              {o.result.recommend_tier2 && (
                                <li>
                                  <a href={NIOSH_TIER2_URL} target="_blank" rel="noreferrer">
                                    {t(lang, 'assess.nioshTier2')}
                                  </a>
                                </li>
                              )}
                              {o.result.show_pel_link ? (
                                <li>
                                  <a href={PEL_TW_URL} target="_blank" rel="noreferrer">
                                    {t(lang, 'assess.pelLink')}
                                  </a>
                                </li>
                              ) : null}
                              {o.result.show_gestis_link ||
                              o.result.result_type === 'not_applicable' ||
                              o.result.result_type === 'band' ||
                              o.result.result_type === 'no_band' ? (
                                <li>
                                  <a href={GESTIS_URL} target="_blank" rel="noreferrer">
                                    {t(lang, 'assess.needGestis')}
                                  </a>
                                </li>
                              ) : null}
                            </ul>
                            {!practice && <div className="actions">
                              <button
                                type="button"
                                className="btn btn-secondary"
                                disabled={pdfBusy}
                                onClick={(ev) => {
                                  ev.stopPropagation()
                                  void exportPdf(() => printAssessmentReport(o.input, o.result))
                                }}
                              >
                                {pdfBusy ? t(lang, 'assess.pdfBusy') : t(lang, 'assess.pdfOne')}
                              </button>
                            </div>}
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>

          {!practice && <div className="actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={pdfBusy}
              onClick={() => void exportPdf(() => printBatchReport(outcomes))}
            >
              {pdfBusy ? t(lang, 'assess.pdfBusy') : t(lang, 'assess.pdfAll')}
            </button>
          </div>}
          {!practice && <p className="footer-note">{t(lang, 'assess.pdfNote')}</p>}
        </section>
      ) : null}
    </div>
  )
}
