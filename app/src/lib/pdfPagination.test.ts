import { describe, expect, it } from 'vitest'
import { findPageBreak } from './pdfPagination'

describe('PDF page boundaries', () => {
  it('keeps the fixed page limit when it lands between lines', () => {
    expect(findPageBreak(0, 100, [{ top: 84, bottom: 96 }, { top: 103, bottom: 117 }])).toBe(100)
  })

  it('backs up before a line crossing the limit', () => {
    expect(findPageBreak(0, 100, [{ top: 92, bottom: 108 }])).toBe(92)
  })

  it('keeps a table row intact even when the limit crosses a line inside it', () => {
    expect(findPageBreak(0, 100, [
      { top: 76, bottom: 114 },
      { top: 92, bottom: 106 },
    ])).toBe(76)
  })

  it('signals when the protected range began on an earlier page', () => {
    expect(findPageBreak(40, 100, [{ top: 30, bottom: 120 }])).toBe(40)
  })
})
