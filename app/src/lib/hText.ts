/** Parse pasted H statements. Do not split on spaces (variants like「H317 1B（皮膚）」). */
export function parseHText(text: string): string[] {
  const trimmed = text.trim()
  if (!trimmed) return []
  if (trimmed === '無' || trimmed.toUpperCase() === 'NONE') return ['無']
  return trimmed
    .split(/[;；,，|]+|[/／](?=\s*(?:H\d{3}|NONE\b|NA\b|無))/i)
    .map((s) => s.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .map((s) => {
      const u = s.toUpperCase()
      if (u === 'NONE' || u === 'NA') return '無'
      return s
    })
}
