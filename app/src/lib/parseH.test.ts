import { describe, expect, it } from 'vitest'
import { parseHText } from './hText'

describe('parseHText', () => {
  it('parses semicolon lists like Excel', () => {
    expect(parseHText('H312;H332;H303')).toEqual(['H312', 'H332', 'H303'])
  })

  it('treats empty as missing', () => {
    expect(parseHText('')).toEqual([])
    expect(parseHText('   ')).toEqual([])
  })

  it('accepts 無', () => {
    expect(parseHText('無')).toEqual(['無'])
  })

  it('does not split variant labels on spaces', () => {
    expect(parseHText('H317 1B（皮膚）;H314')).toEqual(['H317 1B（皮膚）', 'H314'])
  })
})
