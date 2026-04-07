import Link from 'next/link'
import Image from 'next/image'
import type { Player } from '@/lib/types'
import { PlayerStatusBadge } from './PlayerStatusBadge'
import { User } from 'lucide-react'

interface PlayerCardProps {
  player: Player
}

export function PlayerCard({ player }: PlayerCardProps) {
  const positionColors: Record<string, string> = {
    GK: 'bg-yellow-100 text-yellow-800',
    CB: 'bg-blue-100 text-blue-800',
    LB: 'bg-blue-100 text-blue-800',
    RB: 'bg-blue-100 text-blue-800',
    CDM: 'bg-green-100 text-green-800',
    CM: 'bg-green-100 text-green-800',
    CAM: 'bg-green-100 text-green-800',
    LM: 'bg-green-100 text-green-800',
    RM: 'bg-green-100 text-green-800',
    LW: 'bg-red-100 text-red-800',
    RW: 'bg-red-100 text-red-800',
    ST: 'bg-red-100 text-red-800',
  }
  const posColor = positionColors[player.position] ?? 'bg-gray-100 text-gray-800'

  return (
    <Link href={`/players/${player.id}`}>
      <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-14 flex-shrink-0 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
            {player.photo_url ? (
              <Image
                src={player.photo_url}
                alt={player.name}
                fill
                className="object-cover"
              />
            ) : (
              <User size={28} className="text-gray-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              {player.number !== null && (
                <span className="text-lg font-bold text-gray-900">#{player.number}</span>
              )}
              <span className="font-semibold text-gray-900 truncate">{player.name}</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${posColor}`}>
                {player.position}
              </span>
              <PlayerStatusBadge status={player.status} />
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
