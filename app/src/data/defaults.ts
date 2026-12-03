import type { Band, PolicyData, Tier1MappingRow, UserSettings, PolicyMeta } from '../types'
import { PUBLIC_DEMO_TIER1_MAPPING } from './tier1MappingTables'

/** CAS with Taiwan PEL — public demo list (expand via config import). */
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

/** Public demo mapping only — full rules via imported .oeb.json */
export const DEFAULT_TIER1_MAPPING: Tier1MappingRow[] = PUBLIC_DEMO_TIER1_MAPPING

export const DEFAULT_SETTINGS: UserSettings = {
  language: 'zh-TW',
  unit: 'both',
  largeText: false,
}

export const DEFAULT_POLICY_META: PolicyMeta = {
  mappingVersion: 'public-demo-2026-08-01',
  excludedCodesVersion: '2026-08-01',
  pelTwCasVersion: 'public-demo-2026-08-01',
}

export const DEFAULT_POLICY_DATA: PolicyData = {
  tier1Mapping: DEFAULT_TIER1_MAPPING,
  excludedHCodes: DEFAULT_EXCLUDED_H_CODES,
  pelTwCasList: DEFAULT_PEL_TW_CAS,
}

export const SCHEMA_VERSION = '1.0'
export const APP_VERSION = '0.1.0'

/** Soft threshold: below this, UI warns that full org config may be missing. */
export const DEMO_MAPPING_HINT_THRESHOLD = 12

export const PEL_TW_URL =
  'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0060004'
export const GESTIS_URL = 'https://ilv.ifa.dguv.de/'
export const NIOSH_URL = 'https://www.cdc.gov/niosh/docs/2019-132/default.html'

export const NIOSH_TIER2_URL = 'https://wwwn.cdc.gov/niosh-oeb/TierTwo/Overview'

export const BAND_DISPLAY: Record<Band, string> = {
  A: 'A級：Tier I 通常無法分配（方法論限制）',
  B: 'B級：Tier I 通常無法分配（方法論限制）',
  C: 'C級：粒狀物 > 0.1 至 ≤ 1 mg/m³；氣狀物 > 1 至 ≤ 10 ppm',
  D: 'D級：粒狀物 > 0.01 至 ≤ 0.1 mg/m³；氣狀物 > 0.1 至 ≤ 1 ppm',
  E: 'E級：粒狀物 ≤ 0.01 mg/m³；氣狀物 ≤ 0.1 ppm',
}

/** Selectable H statements for the form (mapping labels + excluded + 無). */
export function listSelectableHCodes(mapping: Tier1MappingRow[], excluded: string[]): string[] {
  const set = new Set<string>(['無'])
  for (const row of mapping) set.add(row.h_code.trim())
  for (const code of excluded) set.add(code.trim().toUpperCase())
  return Array.from(set).sort((a, b) => {
    if (a === '無') return -1
    if (b === '無') return 1
    return a.localeCompare(b, 'zh-Hant', { numeric: true })
  })
}
