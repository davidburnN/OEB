import { describe, expect, it } from 'vitest'
import { createBuiltinConfig, toExportBundle, validateConfigBundle } from './config'

describe('config import', () => {
  it('accepts the exported built-in config', () => {
    expect(validateConfigBundle(toExportBundle(createBuiltinConfig())).ok).toBe(true)
  })

  it('rejects mapping keys that collide after normalization', () => {
    const bundle = toExportBundle(createBuiltinConfig())
    const row = bundle.data.tier1Mapping[0]
    bundle.data.tier1Mapping.push({ ...row, h_code: ` ${row.h_code.toLowerCase()} ` })
    expect(validateConfigBundle(bundle)).toMatchObject({ ok: false, error: expect.stringContaining('重複') })
  })

  it('rejects notes that cannot be edited as text', () => {
    const bundle = toExportBundle(createBuiltinConfig())
    const invalid = {
      ...bundle,
      data: {
        ...bundle.data,
        tier1Mapping: [{ ...bundle.data.tier1Mapping[0], notes: 123 }],
      },
    }
    expect(validateConfigBundle(invalid)).toMatchObject({ ok: false, error: expect.stringContaining('notes') })
  })
})
