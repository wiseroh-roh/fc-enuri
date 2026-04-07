'use client'

import { useEffect, useState } from 'react'
import type { Formation, Player } from '@/lib/types'
import Image from 'next/image'
import { User } from 'lucide-react'

interface FormationViewerProps {
  formation: Formation
  players: Player[]
}

export function FormationViewer({ formation, players }: FormationViewerProps) {
  const playerMap = new Map(players.map((p) => [p.id, p]))
  const [visibleCount, setVisibleCount] = useState(0)

  useEffect(() => {
    setVisibleCount(0)
    const total = formation.positions.length
    let i = 0
    const timer = setInterval(() => {
      i++
      setVisibleCount(i)
      if (i >= total) clearInterval(timer)
    }, 80)
    return () => clearInterval(timer)
  }, [formation.positions.length])

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="text-lg font-bold text-gray-900">{formation.name}</span>
        <span className="rounded-full bg-green-100 text-green-800 text-xs px-2.5 py-1 font-medium">
          {formation.scheme}
        </span>
      </div>

      <div
        className="relative rounded-xl overflow-hidden mx-auto w-full"
        style={{ aspectRatio: '7/10', background: 'linear-gradient(180deg, #1e6b2e 0%, #2d7a3a 30%, #2d7a3a 70%, #1e6b2e 100%)', maxWidth: 400 }}
      >
        {/* Animated grass stripes */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.07]">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="absolute left-0 right-0 h-[12.5%]"
              style={{ top: `${i * 12.5}%`, background: i % 2 === 0 ? 'white' : 'transparent' }}
            />
          ))}
        </div>

        {/* Field markings with draw-in animation */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-2 border-white/30"
            style={{ animation: 'scaleIn 0.6s ease-out 0.2s both' }}
          />
          <div
            className="absolute top-1/2 left-4 right-4 h-0.5 bg-white/30 origin-left"
            style={{ animation: 'expandX 0.5s ease-out 0.1s both' }}
          />
          <div
            className="absolute top-4 left-1/4 right-1/4 h-[18%] border-2 border-white/30 border-b-0"
            style={{ animation: 'fadeSlideDown 0.5s ease-out 0.3s both' }}
          />
          <div
            className="absolute bottom-4 left-1/4 right-1/4 h-[18%] border-2 border-white/30 border-t-0"
            style={{ animation: 'fadeSlideUp 0.5s ease-out 0.3s both' }}
          />
          {/* Center dot */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white/30"
            style={{ animation: 'scaleIn 0.3s ease-out 0.5s both' }}
          />
        </div>

        {formation.positions.map((pos, idx) => {
          const player = pos.player_id ? playerMap.get(pos.player_id) : null
          const isVisible = idx < visibleCount
          return (
            <div
              key={idx}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group transition-transform duration-200 hover:scale-110 hover:z-10"
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                opacity: isVisible ? 1 : 0,
                transform: `translate(-50%, -50%) scale(${isVisible ? 1 : 0.3})`,
                transition: 'opacity 0.35s ease-out, transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              {/* Pulse ring on hover */}
              <div className="absolute w-10 h-10 rounded-full bg-white/20 scale-100 group-hover:scale-[1.8] group-hover:opacity-0 transition-all duration-500" />

              <div className="relative w-10 h-10 rounded-full bg-white/20 border-2 border-white/60 flex items-center justify-center overflow-hidden shadow-lg group-hover:border-white group-hover:shadow-white/20 transition-all duration-200">
                {player?.photo_url ? (
                  <Image src={player.photo_url} alt={player.name} fill className="object-cover" />
                ) : player ? (
                  <span className="text-white text-xs font-bold">{player.name.slice(0, 2)}</span>
                ) : (
                  <User size={16} className="text-white/40" />
                )}
              </div>
              <span className="mt-0.5 text-white text-[10px] font-medium drop-shadow bg-black/30 px-1 rounded opacity-80 group-hover:opacity-100 group-hover:bg-black/50 transition-all duration-200">
                {player ? player.name : pos.slot}
              </span>
            </div>
          )
        })}

        <style>{`
          @keyframes scaleIn {
            from { transform: translate(-50%, -50%) scale(0); opacity: 0; }
            to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
          }
          @keyframes expandX {
            from { transform: scaleX(0); }
            to { transform: scaleX(1); }
          }
          @keyframes fadeSlideDown {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes fadeSlideUp {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </div>
    </div>
  )
}
