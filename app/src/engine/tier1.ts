import type {
  AssessmentInput,
  AssessmentResult,
  Band,
  EndpointResult,
  PolicyData,
} from '../types'
import { BAND_DISPLAY, PEL_TW_URL } from '../data/defaults'

const BAND_RANK: Record<Band, number> = {
  A: 1,
  B: 2,
  C: 3,
  D: 4,
  E: 5,
}

export function normalizeCas(cas: string): string {
  return cas.trim().replace(/\s+/g, '')
}

export function normalizeHCode(code: string): string {
  const t = code.trim().toUpperCase()
  if (t === '無' || t === 'NONE' || t === 'NA') return t === '無' || t === 'NONE' || t === 'NA' ? (t === '無' ? '無' : '無') : t
  return t.startsWith('H') ? t : t
}

function isSeriesExcluded(code: string): string | null {
  if (/^H2\d{2}/.test(code)) return '物理危害（H200 系列）'
  if (/^H4\d{2}/.test(code)) return '環境危害（H400 系列）'
  return null
}

export function maxSeverity(bands: Band[]): Band {
  return bands.reduce((a, b) => (BAND_RANK[b] > BAND_RANK[a] ? b : a))
}

export function evaluateTier1(
  input: AssessmentInput,
  policy: PolicyData,
): AssessmentResult {
  const created_at = new Date().toISOString()
  const cas = normalizeCas(input.cas_rn)
  const rawCodes = input.h_statements.map((c) => c.trim()).filter(Boolean)

  // 1. Taiwan PEL CAS list
  if (cas && policy.pelTwCasList.map(normalizeCas).includes(cas)) {
    return {
      result_type: 'pel_reference',
      message: '請參考：勞工作業場所容許暴露標準',
      endpoint_breakdown: [],
      excluded_codes: [],
      show_pel_link: true,
      show_gestis_link: false,
      created_at,
    }
  }

  // 2. Missing H statement
  if (rawCodes.length === 0) {
    return {
      result_type: 'missing_h',
      message: '缺少 H statement，無法進行 OEB 推估',
      endpoint_breakdown: [],
      excluded_codes: [],
      show_pel_link: false,
      show_gestis_link: false,
      created_at,
    }
  }

  // 3. Explicit 「無」
  if (rawCodes.length === 1 && (rawCodes[0] === '無' || rawCodes[0].toUpperCase() === 'NONE')) {
    return {
      result_type: 'not_applicable',
      message: '不適用 OEB Tier I 分類模型',
      endpoint_breakdown: [],
      excluded_codes: [],
      show_pel_link: false,
      show_gestis_link: true,
      created_at,
    }
  }

  // 4. Map H-codes → bands
  const excludedList = new Set(policy.excludedHCodes.map((c) => c.toUpperCase()))
  const byCode = new Map(
    policy.tier1Mapping.map((row) => [row.h_code.toUpperCase(), row]),
  )

  const excluded_codes: AssessmentResult['excluded_codes'] = []
  const endpoint_breakdown: EndpointResult[] = []
  const unmapped: string[] = []

  for (const raw of rawCodes) {
    if (raw === '無') continue
    const code = raw.toUpperCase()

    const seriesReason = isSeriesExcluded(code)
    if (seriesReason) {
      excluded_codes.push({ code, reason: seriesReason })
      continue
    }
    if (excludedList.has(code)) {
      excluded_codes.push({ code, reason: '與職業暴露關聯性低（排除清單）' })
      continue
    }

    const row = byCode.get(code)
    if (!row) {
      unmapped.push(code)
      continue
    }

    endpoint_breakdown.push({
      h_code: code,
      health_endpoint: row.health_endpoint,
      ghs_category: row.ghs_category,
      assigned_band: row.assigned_band,
    })
  }

  if (endpoint_breakdown.length === 0) {
    return {
      result_type: 'no_band',
      message:
        unmapped.length > 0
          ? `無法對應有效健康危害 H-code（未映射：${unmapped.join(', ')}）。建議查詢 GESTIS 或改用 Tier II/III。`
          : '輸入之 H-code 皆被排除或無法映射，無法分配 OEB Band。建議查詢 GESTIS。',
      endpoint_breakdown: [],
      excluded_codes,
      show_pel_link: false,
      show_gestis_link: true,
      created_at,
    }
  }

  const bands = endpoint_breakdown.map((e) => e.assigned_band)
  const final = maxSeverity(bands)

  return {
    result_type: 'band',
    message: `Tier I 最終分級：${final} 級`,
    tier1_band: final,
    band_display: BAND_DISPLAY[final],
    endpoint_breakdown,
    excluded_codes,
    show_pel_link: false,
    show_gestis_link: true,
    created_at,
  }
}

export { PEL_TW_URL }
