import type {
  AssessmentInput,
  AssessmentResult,
  Band,
  EndpointResult,
  PolicyData,
} from '../types'
import type { AppLanguage } from '../i18n/messages'
import { t } from '../i18n/messages'
import { PEL_TW_URL } from '../data/defaults'
import { isTier1MappingValid } from '../data/tier1Criteria'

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

/** Normalize selection keys (supports「H317 1B（皮膚）」「H300 第1級」). */
export function normalizeHKey(code: string): string {
  return code.trim().replace(/\s+/g, ' ').toUpperCase()
}

function hPrefix(code: string): string {
  const m = normalizeHKey(code).match(/^H\d{3}/)
  return m ? m[0] : normalizeHKey(code)
}

function isNone(code: string): boolean {
  const u = code.trim().toUpperCase()
  return code.trim() === '無' || u === 'NONE' || u === 'NA'
}

export function maxSeverity(bands: Band[]): Band {
  return bands.reduce((a, b) => (BAND_RANK[b] > BAND_RANK[a] ? b : a))
}

export function evaluateTier1(
  input: AssessmentInput,
  policy: PolicyData,
  lang: AppLanguage = 'zh-TW',
): AssessmentResult {
  const created_at = new Date().toISOString()
  const cas = normalizeCas(input.cas_rn)
  const rawCodes = input.h_statements.map((c) => c.trim()).filter(Boolean)

  // 1. Taiwan PEL CAS list
  if (cas && policy.pelTwCasList.map(normalizeCas).includes(cas)) {
    return {
      result_type: 'pel_reference',
      message: t(lang, 'engine.pel'),
      endpoint_breakdown: [],
      excluded_codes: [],
      show_pel_link: true,
      show_gestis_link: false,
      created_at,
    }
  }

  if (input.oel_check === 'found') {
    return {
      result_type: 'oel_reference',
      message: t(lang, 'engine.oelFound'),
      endpoint_breakdown: [],
      excluded_codes: [],
      show_pel_link: false,
      show_gestis_link: true,
      created_at,
    }
  }

  // 2. Missing H statement
  if (rawCodes.length === 0) {
    return {
      result_type: 'missing_h',
      message: t(lang, 'engine.missingH'),
      tier2_guidance: t(lang, 'engine.tier2Required'),
      recommend_tier2: true,
      endpoint_breakdown: [],
      excluded_codes: [],
      show_pel_link: false,
      show_gestis_link: false,
      created_at,
    }
  }

  // 3. Explicit 「無」/None
  if (rawCodes.length === 1 && isNone(rawCodes[0])) {
    return {
      result_type: 'not_applicable',
      message: t(lang, 'engine.notApplicable'),
      tier2_guidance: t(lang, 'engine.tier2Required'),
      recommend_tier2: true,
      endpoint_breakdown: [],
      excluded_codes: [],
      show_pel_link: false,
      show_gestis_link: true,
      created_at,
    }
  }

  // 4. Map H selections → bands
  const excludedList = new Set(policy.excludedHCodes.map((c) => normalizeHKey(c)))
  const byCode = new Map(
    policy.tier1Mapping.map((row) => [normalizeHKey(row.h_code), row]),
  )

  const excluded_codes: AssessmentResult['excluded_codes'] = []
  const endpoint_breakdown: EndpointResult[] = []
  const unmapped: string[] = []

  for (const raw of rawCodes) {
    if (isNone(raw)) continue
    const key = normalizeHKey(raw)
    const prefix = hPrefix(raw)

    if (/^H2\d{2}$/.test(prefix)) {
      excluded_codes.push({ code: raw, reason: t(lang, 'engine.excludeSeriesPhys') })
      continue
    }
    if (/^H4\d{2}$/.test(prefix)) {
      excluded_codes.push({ code: raw, reason: t(lang, 'engine.excludeSeriesEnv') })
      continue
    }
    if (excludedList.has(key) || excludedList.has(prefix)) {
      excluded_codes.push({ code: raw, reason: t(lang, 'engine.excludeList') })
      continue
    }

    const row = byCode.get(key)
    if (!row || !isTier1MappingValid(row)) {
      unmapped.push(raw)
      continue
    }

    endpoint_breakdown.push({
      h_code: row.h_code,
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
          ? t(lang, 'engine.noBandUnmapped', { codes: unmapped.join(', ') })
          : t(lang, 'engine.noBandEmpty'),
      unmapped_codes: unmapped,
      tier2_guidance: t(lang, 'engine.tier2Required'),
      recommend_tier2: true,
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
    message: t(lang, 'engine.finalBand', { band: final }),
    tier1_band: final,
    band_display: formatBand(final, input.physical_form, lang),
    unmapped_codes: unmapped,
    recommend_tier2: final !== 'E',
    tier2_guidance: t(lang, final === 'E' ? 'engine.tier2Optional' : 'engine.tier2Required'),
    endpoint_breakdown,
    excluded_codes,
    show_pel_link: false,
    show_gestis_link: true,
    created_at,
  }
}

const EXPOSURE_RANGES = {
  C: { particulate: '> 0.1 至 ≤ 1 mg/m³', vapor: '> 1 至 ≤ 10 ppm' },
  D: { particulate: '> 0.01 至 ≤ 0.1 mg/m³', vapor: '> 0.1 至 ≤ 1 ppm' },
  E: { particulate: '≤ 0.01 mg/m³', vapor: '≤ 0.1 ppm' },
} as const

function formatBand(band: Band, form: AssessmentInput['physical_form'], lang: AppLanguage): string {
  if (!form || band === 'A' || band === 'B') return t(lang, `band.${band}`)
  return `${t(lang, `assess.${form}`)} · ${EXPOSURE_RANGES[band][form].replaceAll(' 至 ', lang === 'en' ? ' to ' : ' 至 ')}`
}

export { PEL_TW_URL }
