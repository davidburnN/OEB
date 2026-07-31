import { useMemo, useState, type FormEvent, Fragment } from 'react'
import type { AssessmentInput, AssessmentResult, RuntimeConfig } from '../types'
import { GESTIS_URL, PEL_TW_URL, listSelectableHCodes } from '../data/defaults'
import { evaluateTier1 } from '../engine/tier1'
import { printAssessmentReport, printBatchReport } from '../lib/pdf'
import { parseHText } from '../lib/hText'
import sampleCases from '../fixtures/tier1-cases.json'
import { HMultiSelect } from './HMultiSelect'

interface Props {
  config: RuntimeConfig
}

interface RowDraft {
  id: string
  item_no: string
  substance_name: string
  cas_rn: string
  h_statements: string[]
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
      row.h_statements.length > 0,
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
  }
}

export function AssessPage({ config }: Props) {
  const [rows, setRows] = useState<RowDraft[]>(() => [newRow(), newRow(), newRow()])
  const [outcomes, setOutcomes] = useState<RowOutcome[] | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState('')
  const [pdfBusy, setPdfBusy] = useState(false)

  const hOptions = useMemo(
    () => listSelectableHCodes(config.data.tier1Mapping, config.data.excludedHCodes),
    [config],
  )

  function updateRow(id: string, patch: Partial<RowDraft>) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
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
      setError('貼上內容是空的')
      return
    }

    const parsed: RowDraft[] = []
    for (const line of lines) {
      const parts = line.includes('\t')
        ? line.split('\t')
        : line.split('|').map((p) => p.trim())
      if (parts.length < 3) {
        setError(`格式不符：${line.slice(0, 40)}…（至少需要：項次、名稱、CAS）`)
        return
      }
      parsed.push(
        newRow({
          item_no: parts[0] ?? '',
          substance_name: parts[1] ?? '',
          cas_rn: parts[2] ?? '',
          h_statements: parseHText(parts[3] ?? ''),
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
    setError('')

    const filled = rows.filter(isRowTouched)
    if (filled.length === 0) {
      setError('請至少填寫一筆化學品')
      setOutcomes(null)
      return
    }

    const numbered = assignAutoItemNos(filled)
    // Reflect auto numbers back into the form so users see them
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
            message: '必填欄位不完整（名稱、CAS）',
            endpoint_breakdown: [],
            excluded_codes: [],
            show_pel_link: false,
            show_gestis_link: false,
            created_at: new Date().toISOString(),
          },
          error: '必填欄位不完整',
        })
        continue
      }
      next.push({ input, result: evaluateTier1(input, config.data) })
    }

    setOutcomes(next)
    setExpandedId(null)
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
      setError('PDF 下載失敗，請再試一次')
    } finally {
      setPdfBusy(false)
    }
  }

  const filledCount = rows.filter(isRowTouched).length

  return (
    <>
      <section className="panel">
        <h2>批次評估</h2>
        <p className="lede">
          條列輸入多筆化學品，一次全部計算。項次可留空，評估時自動遞增編號。H statement 依目前設定檔列出（含等級細項如「H317 1B（皮膚）」）；選「無」表示沒有危害。
        </p>

        <form onSubmit={onSubmit}>
          <div className="table-scroll">
            <table className="batch-table">
              <thead>
                <tr>
                  <th style={{ width: '7rem' }}>項次（選填）</th>
                  <th>化學品名稱</th>
                  <th style={{ width: '9rem' }}>CAS NO.</th>
                  <th style={{ minWidth: '14rem' }}>H statement（多選）</th>
                  <th style={{ width: '3.5rem' }} />
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={row.id}>
                    <td>
                      <input
                        type="text"
                        value={row.item_no}
                        onChange={(e) => updateRow(row.id, { item_no: e.target.value })}
                        placeholder="自動"
                        aria-label={`第 ${idx + 1} 列項次`}
                        autoComplete="off"
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={row.substance_name}
                        onChange={(e) => updateRow(row.id, { substance_name: e.target.value })}
                        placeholder="名稱"
                        aria-label={`第 ${idx + 1} 列名稱`}
                        autoComplete="off"
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={row.cas_rn}
                        onChange={(e) => updateRow(row.id, { cas_rn: e.target.value })}
                        aria-label={`第 ${idx + 1} 列 CAS`}
                        autoComplete="off"
                      />
                    </td>
                    <td>
                      <HMultiSelect
                        value={row.h_statements}
                        options={hOptions}
                        onChange={(h_statements) => updateRow(row.id, { h_statements })}
                        ariaLabel={`第 ${idx + 1} 列 H statement`}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => removeRow(row.id)}
                        aria-label={`刪除第 ${idx + 1} 列`}
                        title="刪除"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {error ? <div className="toast error">{error}</div> : null}

          <div className="actions">
            <button type="submit" className="btn btn-primary">
              全部評估（{filledCount} 筆）
            </button>
            <button type="button" className="btn btn-secondary" onClick={addRow}>
              新增一列
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setPasteOpen((v) => !v)}>
              {pasteOpen ? '關閉貼上' : '貼上清單'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={loadSamples}>
              載入測試案例
            </button>
            <button type="button" className="btn btn-secondary" onClick={reset}>
              清空
            </button>
          </div>
        </form>

        {pasteOpen ? (
          <div style={{ marginTop: 14 }}>
            <label className="field">
              每行一筆：項次［Tab 或 |］名稱［Tab 或 |］CAS［Tab 或 |］H statements（可貼 H314;H318）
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
                套用貼上內容
              </button>
            </div>
          </div>
        ) : null}
      </section>

      {outcomes ? (
        <section className="panel" id="result-panel">
          <h2>批次結果（{outcomes.length}）</h2>
          <p className="lede">點列可展開終點拆解；可一次下載全部 PDF 報告。</p>

          <div className="table-scroll">
            <table className="data batch-results">
              <thead>
                <tr>
                  <th>項次</th>
                  <th>化學品</th>
                  <th>CAS</th>
                  <th>結果</th>
                  <th>Band</th>
                </tr>
              </thead>
              <tbody>
                {outcomes.map((o, i) => {
                  const key = `${o.input.item_no}-${i}`
                  const open = expandedId === key
                  return (
                    <Fragment key={key}>
                      <tr
                        className={`result-row ${o.error ? 'is-error' : ''}`}
                        onClick={() => setExpandedId(open ? null : key)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td>{o.input.item_no || '—'}</td>
                        <td>{o.input.substance_name || '—'}</td>
                        <td>{o.input.cas_rn || '—'}</td>
                        <td>{o.result.message}</td>
                        <td>
                          {o.result.tier1_band ? (
                            <span className="pill">{o.result.tier1_band}</span>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                      {open ? (
                        <tr className="detail-row">
                          <td colSpan={5}>
                            {o.result.band_display ? <p>{o.result.band_display}</p> : null}
                            <p className="footer-note" style={{ marginTop: 0 }}>
                              H：{o.input.h_statements.join('; ') || '（空）'}
                            </p>
                            {o.result.endpoint_breakdown.length > 0 ? (
                              <table className="data">
                                <thead>
                                  <tr>
                                    <th>H-code</th>
                                    <th>終點</th>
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
                            ) : null}
                            {o.result.excluded_codes.length > 0 ? (
                              <ul className="method-list">
                                {o.result.excluded_codes.map((e) => (
                                  <li key={e.code}>
                                    <strong>{e.code}</strong> — {e.reason}
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                            <ul className="method-list">
                              {o.result.show_pel_link ? (
                                <li>
                                  <a href={PEL_TW_URL} target="_blank" rel="noreferrer">
                                    請參考：勞工作業場所容許暴露標準
                                  </a>
                                </li>
                              ) : null}
                              {o.result.show_gestis_link ||
                              o.result.result_type === 'not_applicable' ||
                              o.result.result_type === 'band' ||
                              o.result.result_type === 'no_band' ? (
                                <li>
                                  <a href={GESTIS_URL} target="_blank" rel="noreferrer">
                                    或請查詢德國 GESTIS 資料庫
                                  </a>
                                </li>
                              ) : null}
                            </ul>
                            <div className="actions">
                              <button
                                type="button"
                                className="btn btn-secondary"
                                disabled={pdfBusy}
                                onClick={(ev) => {
                                  ev.stopPropagation()
                                  void exportPdf(() => printAssessmentReport(o.input, o.result))
                                }}
                              >
                                {pdfBusy ? '產生中…' : '下載單筆 PDF'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={pdfBusy}
              onClick={() => void exportPdf(() => printBatchReport(outcomes))}
            >
              {pdfBusy ? '產生中…' : '下載全部 PDF'}
            </button>
          </div>
          <p className="footer-note">
            會直接觸發瀏覽器下載 PDF（不開新視窗）。繁中離線可用。
          </p>
        </section>
      ) : null}
    </>
  )
}
