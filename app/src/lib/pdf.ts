import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import type { AssessmentInput, AssessmentResult } from '../types'
import { GESTIS_URL, NIOSH_TIER2_URL, PEL_TW_URL } from '../data/defaults'
import { findPageBreak, type VerticalSpan } from './pdfPagination'

type BatchItem = { input: AssessmentInput; result: AssessmentResult }

/** Generate PDF and trigger browser download (no new window). */
export async function printAssessmentReport(
  input: AssessmentInput,
  result: AssessmentResult,
): Promise<void> {
  const stamp = fileStamp()
  const name = `oeb-${sanitizeFilename(input.item_no || input.substance_name || 'report')}-${stamp}.pdf`
  await downloadHtmlAsPdf(name, singleSection(input, result))
}

export async function printBatchReport(items: BatchItem[]): Promise<void> {
  const body = items.map((item, i) => singleSection(item.input, item.result, i + 1)).join('<hr />')
  await downloadHtmlAsPdf(`oeb-batch-${items.length}-${fileStamp()}.pdf`, body)
}

async function downloadHtmlAsPdf(filename: string, bodyHtml: string): Promise<void> {
  const host = document.createElement('div')
  host.setAttribute('aria-hidden', 'true')
  host.style.cssText =
    'position:fixed;left:-10000px;top:0;width:794px;background:#fff;color:#2c2418;z-index:-1;'
  host.innerHTML = `
    <div class="oeb-pdf-root" style="padding:32px;font-family:'Noto Sans TC','Microsoft JhengHei','PingFang TC',system-ui,sans-serif;line-height:1.5;overflow-wrap:anywhere;">
      <h1 style="font-size:22px;margin:0 0 8px;">OEB 職業暴露分級 — Tier I 報告</h1>
      ${bodyHtml}
      <p style="color:#6b5e4c;font-size:13px;margin-top:24px;">
        本報告為風險管理決策輔助，不構成法律或專業意見。請合格人員核對 SDS 與官方來源。
      </p>
    </div>
  `
  document.body.appendChild(host)

  try {
    const target = host.querySelector('.oeb-pdf-root') as HTMLElement
    await document.fonts.ready
    const bounds = target.getBoundingClientRect()
    const textRects = measureTextLines(target)
    const rowRects = Array.from(target.querySelectorAll('tr'), (row) => row.getBoundingClientRect())
    const canvas = await html2canvas(target, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    })

    const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' })
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const margin = 8
    const usableWidth = pageWidth - margin * 2
    const usableHeight = pageHeight - margin * 2

    const imgWidth = usableWidth
    const pageCanvasHeight = Math.floor((usableHeight * canvas.width) / imgWidth)
    const scale = canvas.width / bounds.width
    const toSpan = (rect: DOMRect): VerticalSpan => ({
      top: Math.floor((rect.top - bounds.top) * scale - 2),
      bottom: Math.ceil((rect.bottom - bounds.top) * scale + 2),
    })
    const textSpans = textRects.map(toSpan).sort((a, b) => a.top - b.top)
    const protectedSpans = [
      ...textSpans,
      ...rowRects.map(toSpan).filter((span) => span.bottom - span.top < pageCanvasHeight),
    ].sort((a, b) => a.top - b.top)

    let rendered = 0
    let pageIndex = 0
    while (rendered < canvas.height) {
      const limit = Math.min(rendered + pageCanvasHeight, canvas.height)
      let end = limit
      if (limit < canvas.height) {
        end = findPageBreak(rendered, limit, protectedSpans)
        if (end === rendered) end = findPageBreak(rendered, limit, textSpans)
        if (end === rendered) end = limit
      }
      const sliceHeight = end - rendered
      const pageCanvas = document.createElement('canvas')
      pageCanvas.width = canvas.width
      pageCanvas.height = sliceHeight
      const ctx = pageCanvas.getContext('2d')
      if (!ctx) throw new Error('無法建立 PDF 畫布')
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height)
      ctx.drawImage(
        canvas,
        0,
        rendered,
        canvas.width,
        sliceHeight,
        0,
        0,
        canvas.width,
        sliceHeight,
      )

      const pageData = pageCanvas.toDataURL('image/jpeg', 0.92)
      const sliceMm = (sliceHeight * imgWidth) / canvas.width
      if (pageIndex > 0) pdf.addPage()
      pdf.addImage(pageData, 'JPEG', margin, margin, imgWidth, sliceMm)

      rendered = end
      pageIndex += 1
    }

    pdf.save(filename)
  } finally {
    host.remove()
  }
}

function measureTextLines(target: HTMLElement): DOMRect[] {
  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  const lines: DOMRect[] = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue
    range.selectNodeContents(node)
    lines.push(...Array.from(range.getClientRects()).filter((rect) => rect.width > 0 && rect.height > 0))
  }
  return lines
}

function singleSection(input: AssessmentInput, result: AssessmentResult, index?: number): string {
  const excluded = result.excluded_codes
    .map((e) => `<li>${escapeHtml(e.code)} — ${escapeHtml(e.reason)}</li>`)
    .join('')
  const breakdown = result.endpoint_breakdown
    .map(
      (e) =>
        `<tr>
          <td style="border:1px solid #d9cbb4;padding:8px;">${escapeHtml(e.h_code)}</td>
          <td style="border:1px solid #d9cbb4;padding:8px;">${escapeHtml(e.health_endpoint)}</td>
          <td style="border:1px solid #d9cbb4;padding:8px;">${escapeHtml(e.ghs_category)}</td>
          <td style="border:1px solid #d9cbb4;padding:8px;">${escapeHtml(e.assigned_band)}</td>
        </tr>`,
    )
    .join('')

  const title = index != null ? `第 ${index} 筆` : '評估內容'
  const oelCheck = result.result_type === 'pel_reference' ? 'found' : input.oel_check ?? 'unchecked'
  const oelLabels = { found: '有適用 OEL', none_found: '已查核，無適用 OEL', unchecked: 'OEL 尚未查核' }
  const oelSource = result.result_type === 'pel_reference' ? '勞工作業場所容許暴露標準' : input.oel_source

  return `
  <section style="margin-bottom:18px;">
    <h2 style="font-size:18px;margin:0 0 8px;">${escapeHtml(title)} — ${escapeHtml(input.item_no || '無項次')}</h2>
    <p style="color:#6b5e4c;font-size:13px;">產出時間：${escapeHtml(result.created_at)}</p>
    <div style="border:1px solid #cbb89a;padding:14px;margin:12px 0;border-radius:8px;background:#faf6ef;">
      <p><strong>項次</strong>：${escapeHtml(input.item_no)}</p>
      <p><strong>化學品</strong>：${escapeHtml(input.substance_name)}</p>
      <p><strong>CAS NO.</strong>：${escapeHtml(input.cas_rn)}</p>
      <p><strong>物理型態</strong>：${input.physical_form === 'particulate' ? '粉塵／微粒' : input.physical_form === 'vapor' ? '氣體／蒸氣' : '未指定'}</p>
      <p><strong>H statement</strong>：${escapeHtml(input.h_statements.join('; ') || '（空）')}</p>
      <p><strong>OEL 查核</strong>：${oelLabels[oelCheck]}</p>
      <p><strong>OEL 查核來源或限值</strong>：${escapeHtml(oelSource || '—')}</p>
      <p><strong>SDS 版本或 GHS 來源</strong>：${escapeHtml(input.ghs_source || '—')}</p>
    </div>
    <div style="border:1px solid #cbb89a;padding:14px;margin:12px 0;border-radius:8px;background:#faf6ef;">
      <p style="font-size:17px;font-weight:700;margin:0 0 6px;">${escapeHtml(result.message)}</p>
      ${result.band_display ? `<p style="margin:0;">${escapeHtml(result.band_display)}</p>` : ''}
      ${result.result_type === 'band' && oelCheck === 'unchecked' ? '<p>暫定分級，請先確認是否有適用 OEL。</p>' : ''}
      ${result.unmapped_codes?.length ? `<p>未納入判定的 H-code：${escapeHtml(result.unmapped_codes.join(', '))}</p>` : ''}
      ${result.tier2_guidance ? `<p>${escapeHtml(result.tier2_guidance)}</p>` : ''}
    </div>
    ${
      breakdown
        ? `<h3 style="font-size:15px;margin:16px 0 8px;">終點拆解</h3>
           <table style="width:100%;border-collapse:collapse;font-size:13px;">
             <thead><tr>
               <th style="border:1px solid #d9cbb4;padding:8px;background:#efe4d2;text-align:left;">H-code</th>
               <th style="border:1px solid #d9cbb4;padding:8px;background:#efe4d2;text-align:left;">終點</th>
               <th style="border:1px solid #d9cbb4;padding:8px;background:#efe4d2;text-align:left;">GHS</th>
               <th style="border:1px solid #d9cbb4;padding:8px;background:#efe4d2;text-align:left;">Band</th>
             </tr></thead>
             <tbody>${breakdown}</tbody>
           </table>`
        : ''
    }
    ${excluded ? `<h3 style="font-size:15px;margin:16px 0 8px;">已排除</h3><ul>${excluded}</ul>` : ''}
    <h3 style="font-size:15px;margin:16px 0 8px;">參考連結</h3>
    <ul>
      ${result.show_pel_link ? `<li>請參考：勞工作業場所容許暴露標準 — ${escapeHtml(PEL_TW_URL)}</li>` : ''}
      ${result.show_gestis_link ? `<li>或請查詢德國 GESTIS 資料庫 — ${escapeHtml(GESTIS_URL)}</li>` : ''}
      ${result.recommend_tier2 ? `<li>NIOSH Tier II — ${escapeHtml(NIOSH_TIER2_URL)}</li>` : ''}
      ${!result.show_pel_link && !result.show_gestis_link && !result.recommend_tier2 ? '<li>無需外部查詢連結</li>' : ''}
    </ul>
  </section>`
}

function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function sanitizeFilename(name: string): string {
  return name.replace(/[\\/:*?"<>|]+/g, '_').slice(0, 40) || 'report'
}

function fileStamp(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`
}
