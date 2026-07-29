/** Parse Excel-style H statements: H312;H332;H303 or comma / newline. */
export function parseHText(text: string): string[] {
  const trimmed = text.trim()
  if (!trimmed) return []
  if (trimmed === '無' || trimmed.toUpperCase() === 'NONE') return ['無']
  return trimmed
    .split(/[;；,，\s|／/]+/)
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .map((s) => (s === 'NONE' || s === 'NA' ? '無' : s))
}
