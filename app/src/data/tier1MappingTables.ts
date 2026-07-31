import type { Tier1MappingRow } from '../types'

/**
 * Public built-in mapping only — enough for open demo / §9.1.
 * Full C/D/E know-how must NOT ship in the public bundle; import via .oeb.json.
 */
export const PUBLIC_DEMO_TIER1_MAPPING: Tier1MappingRow[] = [
  {
    h_code: 'H302',
    ghs_category: 'Acute Tox. Oral Cat.4',
    health_endpoint: '急性毒性',
    assigned_band: 'C',
  },
  {
    h_code: 'H314',
    ghs_category: 'Skin Corr. Cat.1',
    health_endpoint: '皮膚腐蝕／刺激',
    assigned_band: 'E',
  },
  {
    h_code: 'H318',
    ghs_category: 'Eye Dam. Cat.1',
    health_endpoint: '嚴重眼損傷／刺激',
    assigned_band: 'E',
  },
  {
    h_code: 'H319',
    ghs_category: 'Eye Irrit. Cat.2',
    health_endpoint: '嚴重眼損傷／刺激',
    assigned_band: 'C',
  },
  {
    h_code: 'H332',
    ghs_category: 'Acute Tox. Inhalation Cat.4',
    health_endpoint: '急性毒性',
    assigned_band: 'C',
  },
]
