import type { Match, MatchStats } from '@/lib/types'

export function computeStats(matches: Match[]): MatchStats {
  const wins = matches.filter((m) => m.result === 'win').length
  const draws = matches.filter((m) => m.result === 'draw').length
  const losses = matches.filter((m) => m.result === 'loss').length
  const total = matches.length
  const goalsFor = matches.reduce((s, m) => s + m.our_score, 0)
  const goalsAgainst = matches.reduce((s, m) => s + m.their_score, 0)

  const sorted = [...matches].sort(
    (a, b) => new Date(b.match_date).getTime() - new Date(a.match_date).getTime()
  )
  const form = sorted.slice(0, 5).map((m) => m.result)

  let streak = ''
  if (form.length > 0) {
    const last = form[0]
    let count = 0
    for (const r of form) {
      if (r === last) count++
      else break
    }
    const label = last === 'win' ? 'W' : last === 'draw' ? 'D' : 'L'
    streak = `${label}${count}`
  }

  return {
    total,
    wins,
    draws,
    losses,
    winRate: total > 0 ? Math.round((wins / total) * 100) : 0,
    goalsFor,
    goalsAgainst,
    goalDiff: goalsFor - goalsAgainst,
    form,
    streak,
  }
}
