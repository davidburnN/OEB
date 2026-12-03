export type Band = 'A' | 'B' | 'C' | 'D' | 'E'

export type ResultType =
  | 'pel_reference'
  | 'oel_reference'
  | 'missing_h'
  | 'not_applicable'
  | 'band'
  | 'no_band'

export type HealthEndpoint =
  | '致癌性'
  | '生殖細胞致突變毒性'
  | '特定標的器官毒性（重複暴露）'
  | '急性毒性'
  | '生殖毒性'
  | '皮膚腐蝕／刺激'
  | '呼吸致敏'
  | '皮膚致敏'
  | '嚴重眼損傷／刺激'

export interface Tier1MappingRow {
  h_code: string
  ghs_category: string
  health_endpoint: HealthEndpoint | string
  assigned_band: Band
  notes?: string
}

export interface EndpointResult {
  h_code: string
  health_endpoint: string
  ghs_category: string
  assigned_band: Band
}

export type PhysicalForm = 'particulate' | 'vapor'
export type OelCheck = 'unchecked' | 'none_found' | 'found'

export interface AssessmentInput {
  item_no: string
  substance_name: string
  cas_rn: string
  h_statements: string[]
  physical_form?: PhysicalForm
  oel_check?: OelCheck
  oel_source?: string
  ghs_source?: string
}

export interface AssessmentResult {
  result_type: ResultType
  message: string
  tier1_band?: Band
  band_display?: string
  unmapped_codes?: string[]
  tier2_guidance?: string
  recommend_tier2?: boolean
  endpoint_breakdown: EndpointResult[]
  excluded_codes: Array<{ code: string; reason: string }>
  show_pel_link: boolean
  show_gestis_link: boolean
  created_at: string
}

export interface UserSettings {
  language: 'zh-TW' | 'en'
  unit: 'ppm' | 'mg/m3' | 'both'
  largeText: boolean
}

export interface PolicyMeta {
  mappingVersion: string
  excludedCodesVersion: string
  pelTwCasVersion: string
}

export interface PolicyData {
  tier1Mapping: Tier1MappingRow[]
  excludedHCodes: string[]
  pelTwCasList: string[]
}

export interface ConfigBundle {
  schemaVersion: string
  type: 'oeb-config-bundle'
  appVersionMin: string
  exportedAt: string
  settings: UserSettings
  policy: PolicyMeta
  data: PolicyData
}

export interface RuntimeConfig {
  schemaVersion: string
  settings: UserSettings
  policy: PolicyMeta
  data: PolicyData
  source: 'builtin' | 'imported'
  importedAt: string | null
}

export type AppView = 'assess' | 'method' | 'tier2' | 'settings'
