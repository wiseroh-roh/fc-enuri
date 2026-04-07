'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
import type { Season } from '@/lib/types'

interface SeasonFilterProps {
  seasons: Season[]
  currentSeasonId: string | null
}

export function SeasonFilter({ seasons, currentSeasonId }: SeasonFilterProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  function handleChange(seasonId: string | null) {
    const params = new URLSearchParams(searchParams.toString())
    if (seasonId) {
      params.set('season', seasonId)
    } else {
      params.delete('season')
    }
    router.push(`/matches?${params.toString()}`)
  }

  if (seasons.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      <button
        onClick={() => handleChange(null)}
        className={cn(
          'px-4 py-1.5 rounded-full text-sm font-medium transition-colors border',
          currentSeasonId === null
            ? 'bg-green-600 text-white border-green-600'
            : 'bg-white text-gray-600 border-gray-300 hover:border-green-400 hover:text-green-700'
        )}
      >
        전체
      </button>
      {seasons.map((season) => (
        <button
          key={season.id}
          onClick={() => handleChange(season.id)}
          className={cn(
            'px-4 py-1.5 rounded-full text-sm font-medium transition-colors border',
            currentSeasonId === season.id
              ? 'bg-green-600 text-white border-green-600'
              : 'bg-white text-gray-600 border-gray-300 hover:border-green-400 hover:text-green-700'
          )}
        >
          {season.name}
          {season.is_active && (
            <span className="ml-1 text-xs opacity-75">(활성)</span>
          )}
        </button>
      ))}
    </div>
  )
}
