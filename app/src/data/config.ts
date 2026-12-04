import type { ConfigBundle, RuntimeConfig, UserSettings, PolicyData, PolicyMeta } from '../types'
import {
  APP_VERSION,
  DEFAULT_POLICY_DATA,
  DEFAULT_POLICY_META,
  DEFAULT_SETTINGS,
  SCHEMA_VERSION,
} from './defaults'
import { isAppLanguage } from '../i18n/messages'
import { isTier1MappingValid } from './tier1Criteria'
import { normalizeHKey } from '../engine/tier1'

const STORAGE_KEY = 'oeb.runtime-config.v1'

export function validateConfigBundle(input: unknown): { ok: true; value: ConfigBundle } | { ok: false; error: string } {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: '設定檔必須是 JSON 物件' }
  }
  const obj = input as Record<string, unknown>

  if (obj.type !== 'oeb-config-bundle') {
    return { ok: false, error: 'type 必須為 oeb-config-bundle' }
  }
  if (typeof obj.schemaVersion !== 'string') {
    return { ok: false, error: '缺少 schemaVersion' }
  }
  if (obj.schemaVersion !== '1.0') {
    return { ok: false, error: `不相容的 schemaVersion：${obj.schemaVersion}（目前支援 1.0）` }
  }

  const settings = obj.settings as UserSettings | undefined
  if (!settings || typeof settings !== 'object') {
    return { ok: false, error: '缺少 settings' }
  }

  const policy = obj.policy as PolicyMeta | undefined
  if (!policy || typeof policy !== 'object') {
    return { ok: false, error: '缺少 policy' }
  }
  for (const key of ['mappingVersion', 'excludedCodesVersion', 'pelTwCasVersion'] as const) {
    if (typeof policy[key] !== 'string' || !policy[key]) {
      return { ok: false, error: `policy.${key} 必須是非空字串` }
    }
  }

  const data = obj.data as PolicyData | undefined
  if (!data || typeof data !== 'object') {
    return { ok: false, error: '缺少 data' }
  }
  if (!Array.isArray(data.tier1Mapping)) {
    return { ok: false, error: 'data.tier1Mapping 必須是陣列' }
  }
  if (!Array.isArray(data.excludedHCodes)) {
    return { ok: false, error: 'data.excludedHCodes 必須是陣列' }
  }
  if (!Array.isArray(data.pelTwCasList)) {
    return { ok: false, error: 'data.pelTwCasList 必須是陣列' }
  }

  const mappingKeys = new Set<string>()
  for (const [i, row] of data.tier1Mapping.entries()) {
    if (!row || typeof row !== 'object') {
      return { ok: false, error: `tier1Mapping[${i}] 格式錯誤` }
    }
    const r = row as unknown as Record<string, unknown>
    if (typeof r.h_code !== 'string' || typeof r.ghs_category !== 'string' ||
        typeof r.health_endpoint !== 'string' || !r.health_endpoint.trim()) {
      return { ok: false, error: `tier1Mapping[${i}] 缺少必要字串欄位` }
    }
    if (!isTier1MappingValid(row)) {
      return { ok: false, error: `tier1Mapping[${i}] (${r.h_code}) 的 GHS 類別或分級不符合 NIOSH Table 2-1` }
    }
    if (r.notes !== undefined && typeof r.notes !== 'string') {
      return { ok: false, error: `tier1Mapping[${i}].notes 必須為字串` }
    }
    const key = normalizeHKey(r.h_code)
    if (mappingKeys.has(key)) {
      return { ok: false, error: `tier1Mapping[${i}] (${r.h_code}) 與其他 H 選項重複` }
    }
    mappingKeys.add(key)
  }

  if (!data.excludedHCodes.every((c) => typeof c === 'string')) {
    return { ok: false, error: 'excludedHCodes 必須全為字串' }
  }
  if (!data.pelTwCasList.every((c) => typeof c === 'string')) {
    return { ok: false, error: 'pelTwCasList 必須全為字串' }
  }

  return {
    ok: true,
    value: {
      schemaVersion: obj.schemaVersion,
      type: 'oeb-config-bundle',
      appVersionMin: typeof obj.appVersionMin === 'string' ? obj.appVersionMin : APP_VERSION,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      settings: {
        language: isAppLanguage(settings.language) ? settings.language : 'zh-TW',
        unit: settings.unit === 'ppm' || settings.unit === 'mg/m3' ? settings.unit : 'both',
        largeText: Boolean(settings.largeText),
      },
      policy,
      data: {
        tier1Mapping: data.tier1Mapping,
        excludedHCodes: data.excludedHCodes,
        pelTwCasList: data.pelTwCasList,
      },
    },
  }
}

export function createBuiltinConfig(): RuntimeConfig {
  return {
    schemaVersion: SCHEMA_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    policy: { ...DEFAULT_POLICY_META },
    data: {
      tier1Mapping: [...DEFAULT_POLICY_DATA.tier1Mapping],
      excludedHCodes: [...DEFAULT_POLICY_DATA.excludedHCodes],
      pelTwCasList: [...DEFAULT_POLICY_DATA.pelTwCasList],
    },
    source: 'builtin',
    importedAt: null,
  }
}

export function loadRuntimeConfig(): RuntimeConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createBuiltinConfig()
    const parsed = JSON.parse(raw) as RuntimeConfig
    if (!parsed?.data?.tier1Mapping || !parsed?.policy) {
      return createBuiltinConfig()
    }
    return parsed
  } catch {
    return createBuiltinConfig()
  }
}

export function saveRuntimeConfig(config: RuntimeConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
}

export function clearRuntimeConfig(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function toExportBundle(config: RuntimeConfig): ConfigBundle {
  return {
    schemaVersion: SCHEMA_VERSION,
    type: 'oeb-config-bundle',
    appVersionMin: APP_VERSION,
    exportedAt: new Date().toISOString(),
    settings: config.settings,
    policy: config.policy,
    data: config.data,
  }
}

export function formatExportFilename(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`
  return `oeb-config-${stamp}.oeb.json`
}

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
