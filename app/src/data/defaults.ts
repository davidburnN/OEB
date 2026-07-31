import type { Band, PolicyData, Tier1MappingRow, UserSettings, PolicyMeta } from '../types'

/** CAS with Taiwan PEL — derived from §9.1 acceptance cases that expect PEL reference. */
export const DEFAULT_PEL_TW_CAS: string[] = [
  '50-00-0',
  '64-19-7',
  '142-82-5',
  '67-56-1',
  '108-88-3',
  '7664-93-9',
  '1310-73-2',
  '1330-20-7',
]

/** Excluded H-codes from README §2.3 */
export const DEFAULT_EXCLUDED_H_CODES: string[] = [
  // Physical hazards H200 series handled by prefix rule
  // Environmental H400 series handled by prefix rule
  'H303',
  'H304',
  'H305',
  'H313',
  'H316',
  'H320',
  'H333',
  'H336',
  'H362',
]

/**
 * Tier I mapping subset sufficient for §9.1 band cases + common H-codes.
 * Expand later via config import.
 */
export const DEFAULT_TIER1_MAPPING: Tier1MappingRow[] = [
  // Acute toxicity
  { h_code: 'H300', ghs_category: 'Acute Tox. Oral Cat.1/2', health_endpoint: '急性毒性', assigned_band: 'E' },
  { h_code: 'H301', ghs_category: 'Acute Tox. Oral Cat.3', health_endpoint: '急性毒性', assigned_band: 'D' },
  { h_code: 'H302', ghs_category: 'Acute Tox. Oral Cat.4', health_endpoint: '急性毒性', assigned_band: 'C' },
  { h_code: 'H310', ghs_category: 'Acute Tox. Dermal Cat.1/2', health_endpoint: '急性毒性', assigned_band: 'E' },
  { h_code: 'H311', ghs_category: 'Acute Tox. Dermal Cat.3', health_endpoint: '急性毒性', assigned_band: 'D' },
  { h_code: 'H312', ghs_category: 'Acute Tox. Dermal Cat.4', health_endpoint: '急性毒性', assigned_band: 'C' },
  { h_code: 'H330', ghs_category: 'Acute Tox. Inhalation Cat.1/2', health_endpoint: '急性毒性', assigned_band: 'E' },
  { h_code: 'H331', ghs_category: 'Acute Tox. Inhalation Cat.3', health_endpoint: '急性毒性', assigned_band: 'D' },
  { h_code: 'H332', ghs_category: 'Acute Tox. Inhalation Cat.4', health_endpoint: '急性毒性', assigned_band: 'C' },

  // Skin
  { h_code: 'H314', ghs_category: 'Skin Corr. Cat.1', health_endpoint: '皮膚腐蝕／刺激', assigned_band: 'E' },
  { h_code: 'H315', ghs_category: 'Skin Irrit. Cat.2', health_endpoint: '皮膚腐蝕／刺激', assigned_band: 'C' },

  // Eye
  { h_code: 'H318', ghs_category: 'Eye Dam. Cat.1', health_endpoint: '嚴重眼損傷／刺激', assigned_band: 'E' },
  { h_code: 'H319', ghs_category: 'Eye Irrit. Cat.2', health_endpoint: '嚴重眼損傷／刺激', assigned_band: 'C' },

  // Sensitisation
  { h_code: 'H334', ghs_category: 'Resp. Sens. Cat.1', health_endpoint: '呼吸致敏', assigned_band: 'E' },
  { h_code: 'H317', ghs_category: 'Skin Sens. Cat.1', health_endpoint: '皮膚致敏', assigned_band: 'D' },

  // Germ cell mutagenicity
  { h_code: 'H340', ghs_category: 'Muta. Cat.1A/1B', health_endpoint: '生殖細胞致突變毒性', assigned_band: 'E' },
  { h_code: 'H341', ghs_category: 'Muta. Cat.2', health_endpoint: '生殖細胞致突變毒性', assigned_band: 'D' },

  // Carcinogenicity
  { h_code: 'H350', ghs_category: 'Carc. Cat.1A/1B', health_endpoint: '致癌性', assigned_band: 'E' },
  { h_code: 'H351', ghs_category: 'Carc. Cat.2', health_endpoint: '致癌性', assigned_band: 'D' },

  // Reproductive toxicity
  { h_code: 'H360', ghs_category: 'Repr. Cat.1A/1B', health_endpoint: '生殖毒性', assigned_band: 'E' },
  { h_code: 'H361', ghs_category: 'Repr. Cat.2', health_endpoint: '生殖毒性', assigned_band: 'D' },

  // STOT RE
  { h_code: 'H372', ghs_category: 'STOT RE Cat.1', health_endpoint: '特定標的器官毒性（重複暴露）', assigned_band: 'E' },
  { h_code: 'H373', ghs_category: 'STOT RE Cat.2', health_endpoint: '特定標的器官毒性（重複暴露）', assigned_band: 'D' },
]

export const DEFAULT_SETTINGS: UserSettings = {
  language: 'zh-TW',
  unit: 'both',
  largeText: false,
}

export const DEFAULT_POLICY_META: PolicyMeta = {
  mappingVersion: '2026-07-29-mvp',
  excludedCodesVersion: '2026-07-29-mvp',
  pelTwCasVersion: '2026-07-29-mvp',
}

export const DEFAULT_POLICY_DATA: PolicyData = {
  tier1Mapping: DEFAULT_TIER1_MAPPING,
  excludedHCodes: DEFAULT_EXCLUDED_H_CODES,
  pelTwCasList: DEFAULT_PEL_TW_CAS,
}

export const SCHEMA_VERSION = '1.0'
export const APP_VERSION = '0.1.0'

export const PEL_TW_URL =
  'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0060004'
export const GESTIS_URL = 'https://ilv.ifa.dguv.de/'
export const NIOSH_URL = 'https://www.cdc.gov/niosh/docs/2019-132/default.html'

export const BAND_DISPLAY: Record<Band, string> = {
  A: 'A級：Tier I 通常無法分配（方法論限制）',
  B: 'B級：Tier I 通常無法分配（方法論限制）',
  C: 'C級：粒狀物 > 0.1 至 ≤ 1 mg/m³；氣狀物 > 1 至 ≤ 10 ppm',
  D: 'D級：粒狀物 > 0.01 至 ≤ 0.1 mg/m³；氣狀物 > 0.1 至 ≤ 1 ppm',
  E: 'E級：粒狀物 ≤ 0.01 mg/m³；氣狀物 ≤ 0.1 ppm',
}

/** Selectable H statements for the form (mapping + excluded + 無). */
export function listSelectableHCodes(mapping: Tier1MappingRow[], excluded: string[]): string[] {
  const set = new Set<string>(['無'])
  for (const row of mapping) set.add(row.h_code.toUpperCase())
  for (const code of excluded) set.add(code.toUpperCase())
  return Array.from(set).sort((a, b) => {
    if (a === '無') return -1
    if (b === '無') return 1
    return a.localeCompare(b, 'en', { numeric: true })
  })
}
