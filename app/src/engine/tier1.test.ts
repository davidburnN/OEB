import { describe, expect, it } from 'vitest'
import cases from '../fixtures/tier1-cases.json'
import { evaluateTier1 } from './tier1'
import { DEFAULT_POLICY_DATA } from '../data/defaults'
import { isTier1MappingValid } from '../data/tier1Criteria'

describe('Tier I engine vs §9.1 cases', () => {
  it('keeps the applicable exposure range and unmapped codes in a partial assessment', () => {
    const result = evaluateTier1(
      {
        item_no: '1',
        substance_name: 'Test',
        cas_rn: '0-0-0',
        h_statements: ['H332', 'H360'],
        physical_form: 'vapor',
        oel_check: 'none_found',
      },
      DEFAULT_POLICY_DATA,
      'en',
    )
    expect(result.tier1_band).toBe('C')
    expect(result.band_display).toContain('ppm')
    expect(result.band_display).not.toContain('mg/m³')
    expect(result.unmapped_codes).toEqual(['H360'])
    expect(result.recommend_tier2).toBe(true)
  })

  it('uses a reported OEL before attempting Tier I banding', () => {
    const result = evaluateTier1(
      {
        item_no: '1',
        substance_name: 'Test',
        cas_rn: '0-0-0',
        h_statements: ['H314'],
        oel_check: 'found',
        oel_source: 'GESTIS',
      },
      DEFAULT_POLICY_DATA,
    )
    expect(result.result_type).toBe('oel_reference')
    expect(result.tier1_band).toBeUndefined()
    expect(result.recommend_tier2).toBeFalsy()
  })

  it('validates category-dependent mappings and rejects unsupported Tier I bands', () => {
    const row = {
      h_code: 'H360 1B',
      ghs_category: 'Repr. Cat.1B',
      health_endpoint: 'Reproductive toxicity',
      assigned_band: 'D' as const,
    }
    expect(isTier1MappingValid(row)).toBe(true)
    expect(isTier1MappingValid({ ...row, h_code: 'H360 1A' })).toBe(false)
    expect(isTier1MappingValid({ ...row, h_code: 'H360' })).toBe(false)
    expect(isTier1MappingValid({ ...row, assigned_band: 'A' })).toBe(false)
    expect(isTier1MappingValid({ ...row, h_code: 'H360 1A', ghs_category: 'Repr. Cat.1A', assigned_band: 'E' })).toBe(true)
  })

  for (const c of cases) {
    it(`${c.id} ${c.substance_name}`, () => {
      const result = evaluateTier1(
        {
          item_no: c.id,
          substance_name: c.substance_name,
          cas_rn: c.cas_rn,
          h_statements: c.h_statements,
        },
        DEFAULT_POLICY_DATA,
      )

      expect(result.result_type).toBe(c.expected.result_type)

      if (c.expected.result_type === 'pel_reference') {
        expect(result.message).toContain('勞工作業場所容許暴露標準')
        expect(result.show_pel_link).toBe(true)
      }

      if (c.expected.result_type === 'missing_h') {
        expect(result.message).toContain('缺少 H statement')
      }

      if (c.expected.result_type === 'not_applicable') {
        expect(result.message).toContain('不適用 OEB Tier I')
        expect(result.show_gestis_link).toBe(true)
      }

      if (c.expected.result_type === 'band') {
        expect(result.tier1_band).toBe(c.expected.tier1_band)
        expect(result.band_display).toBeTruthy()
        if (c.expected.show_gestis) {
          expect(result.show_gestis_link).toBe(true)
        }
      }
    })
  }

  it('CAS 50-00-0 in PEL list takes priority over H statements', () => {
    const result = evaluateTier1(
      {
        item_no: 'PEL-50000',
        substance_name: '甲醛',
        cas_rn: '50-00-0',
        h_statements: ['H301', 'H311', 'H331', 'H314', 'H317', 'H341', 'H350'],
      },
      DEFAULT_POLICY_DATA,
    )
    expect(result.result_type).toBe('pel_reference')
    expect(result.message).toBe('請參考：勞工作業場所容許暴露標準')
    expect(result.show_pel_link).toBe(true)
  })

  it('distinguishes H317 category variants when present in policy', () => {
    const policy = {
      ...DEFAULT_POLICY_DATA,
      tier1Mapping: [
        ...DEFAULT_POLICY_DATA.tier1Mapping,
        {
          h_code: 'H317 1B（皮膚）',
          ghs_category: 'Skin Sens. 1B',
          health_endpoint: '皮膚致敏',
          assigned_band: 'C' as const,
        },
        {
          h_code: 'H317 1/1A',
          ghs_category: 'Skin Sens. 1/1A',
          health_endpoint: '皮膚致敏',
          assigned_band: 'D' as const,
        },
      ],
      pelTwCasList: [],
    }

    expect(
      evaluateTier1(
        { item_no: '1', substance_name: 'a', cas_rn: '0-0-0', h_statements: ['H317 1B（皮膚）'] },
        policy,
      ).tier1_band,
    ).toBe('C')

    expect(
      evaluateTier1(
        { item_no: '2', substance_name: 'b', cas_rn: '0-0-0', h_statements: ['H317 1/1A'] },
        policy,
      ).tier1_band,
    ).toBe('D')
  })
})
