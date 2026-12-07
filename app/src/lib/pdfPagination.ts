export interface VerticalSpan {
  top: number
  bottom: number
}

/** Find the last boundary before the page limit that leaves the given spans intact. */
export function findPageBreak(
  start: number,
  limit: number,
  spans: readonly VerticalSpan[],
): number {
  let boundary = limit
  for (let i = spans.length - 1; i >= 0; i--) {
    const span = spans[i]
    if (span.top < boundary && span.bottom > boundary) {
      boundary = span.top
    }
  }
  return Math.max(start, boundary)
}
