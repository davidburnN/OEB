import type { Tier1MappingRow } from '../types'

type Tier1Band = 'C' | 'D' | 'E'

// NIOSH 2019-132, Table 2-1. These are public validation criteria.
const criteria: Record<string, Partial<Record<string, Tier1Band>>> = {
  H300: { '1': 'E', '2': 'D' },
  H301: { '3': 'C' },
  H302: { '4': 'C' },
  H310: { '1': 'E', '2': 'D' },
  H311: { '3': 'C' },
  H312: { '4': 'C' },
  H314: { '1': 'E', '1A': 'E', '1B': 'E', '1C': 'E' },
  H315: { '2': 'C' },
  H317: { '1': 'D', '1A': 'D', '1B': 'C' },
  H318: { '1': 'E' },
  H319: { '2': 'C', '2A': 'C', '2B': 'C' },
  H330: { '1': 'E', '2': 'D' },
  H331: { '3': 'C' },
  H332: { '4': 'C' },
  H334: { '1': 'E', '1A': 'E', '1B': 'D' },
  H335: { '3': 'C' },
  H340: { '1': 'E', '1A': 'E', '1B': 'E' },
  H341: { '2': 'D' },
  H350: { '1': 'E', '1A': 'E', '1B': 'E' },
  H351: { '2': 'E' },
  H360: { '1': 'E', '1A': 'E', '1B': 'D' },
  H361: { '2': 'C' },
  H370: { '1': 'E' },
  H371: { '2': 'C' },
  H372: { '1': 'E' },
  H373: { '2': 'C' },
}

function categories(text: string): string[] {
  const match = text.normalize('NFKC').toUpperCase().match(
    /(?:^|[\s.(第])([1-4][ABC]?(?:\s*[/,、]\s*[1-4][ABC]?)*)(?=\s*(?:級|類|\(|\)|$))/,
  )
  return match ? match[1].split(/\s*[/,、]\s*/) : []
}

export function isTier1MappingValid(row: Tier1MappingRow): boolean {
  const match = row.h_code.normalize('NFKC').trim().toUpperCase().match(/^(H\d{3})(?!\d)(.*)$/)
  if (!match) return false
  const bands = criteria[match[1]]
  if (!bands) return false

  const declared = categories(row.ghs_category)
  const inLabel = categories(match[2])
  const requiresCategoryInLabel = new Set(Object.values(bands)).size > 1
  return declared.length > 0 &&
    (!requiresCategoryInLabel || inLabel.length > 0) &&
    declared.every((category) => bands[category] === row.assigned_band) &&
    inLabel.every((category) => declared.includes(category))
}
