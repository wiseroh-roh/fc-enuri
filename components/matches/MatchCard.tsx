import Link from 'next/link'
import type { Match } from '@/lib/types'
import { cn } from '@/lib/utils/cn'

interface MatchCardProps {
  match: Match
}

const RESULT_STYLES = {
  win: { bg: 'bg-green-50 border-green-200', badge: 'bg-green-500 text-white', label: 'W' },
  draw: { bg: 'bg-yellow-50 border-yellow-200', badge: 'bg-yellow-500 text-white', label: 'D' },
  loss: { bg: 'bg-red-50 border-red-200', badge: 'bg-red-500 text-white', label: 'L' },
}

export function MatchCard({ match }: MatchCardProps) {
  const style = RESULT_STYLES[match.result] ?? RESULT_STYLES.draw

  return (
    <Link href={`/matches/${match.id}`}>
      <div className={cn('rounded-xl border p-4 hover:shadow-md transition-shadow', style.bg)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={cn('w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold', style.badge)}>
              {style.label}
            </span>
            <div>
              <p className="font-semibold text-gray-900">vs {match.opponent}</p>
              <p className="text-xs text-gray-500">{new Date(match.match_date).toLocaleDateString('ko-KR')}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">
              {match.our_score} : {match.their_score}
            </p>
            {match.formations && (
              <p className="text-xs text-gray-400">{match.formations.scheme}</p>
            )}
          </div>
        </div>
        {match.note && (
          <p className="mt-2 text-xs text-gray-500 line-clamp-1">{match.note}</p>
        )}
      </div>
    </Link>
  )
}
