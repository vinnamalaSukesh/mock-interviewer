export function average(numbers) {
  if (!numbers.length) return null
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length
}

export function formatScore(score) {
  return score === null ? '–' : String(Math.round(score * 10) / 10)
}

export function formatDate(date) {
  // Dates are plain YYYY-MM-DD, so format in UTC to avoid shifting a day.
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

/** Average score per focus area, weakest first. Mixed interviews don't belong to one area, so they're left out. */
export function scoresByFocus(interviews) {
  const groups = {}
  for (const { focus, overall_score } of interviews) {
    if (focus === 'mixed') continue
    groups[focus] = [...(groups[focus] ?? []), overall_score]
  }
  return Object.entries(groups)
    .map(([focus, scores]) => ({ focus, score: average(scores), count: scores.length }))
    .sort((a, b) => a.score - b.score)
}
