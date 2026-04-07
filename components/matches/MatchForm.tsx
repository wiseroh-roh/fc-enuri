'use client'

import { useState, useTransition } from 'react'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import type { Formation, Match, Player, Season } from '@/lib/types'

interface SelectedPlayer {
  player_id: string
  goals: number
  assists: number
}

interface MatchFormProps {
  match?: Match
  formations: Formation[]
  seasons?: Season[]
  players?: Player[]
  initialPlayers?: SelectedPlayer[]
  action: (data: {
    match_date: string
    opponent: string
    our_score: number
    their_score: number
    formation_id?: string | null
    season_id?: string | null
    note?: string
    players?: SelectedPlayer[]
  }) => Promise<void>
  submitLabel?: string
}

export function MatchForm({
  match,
  formations,
  seasons = [],
  players = [],
  initialPlayers = [],
  action,
  submitLabel = '저장',
}: MatchFormProps) {
  const [isPending, startTransition] = useTransition()
  const [selectedPlayers, setSelectedPlayers] = useState<SelectedPlayer[]>(initialPlayers)

  function handlePlayerToggle(playerId: string, checked: boolean) {
    if (checked) {
      setSelectedPlayers((prev) => [...prev, { player_id: playerId, goals: 0, assists: 0 }])
    } else {
      setSelectedPlayers((prev) => prev.filter((p) => p.player_id !== playerId))
    }
  }

  function handleStatChange(
    playerId: string,
    field: 'goals' | 'assists',
    value: number
  ) {
    setSelectedPlayers((prev) =>
      prev.map((p) => (p.player_id === playerId ? { ...p, [field]: value } : p))
    )
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(() =>
      action({
        match_date: fd.get('match_date') as string,
        opponent: fd.get('opponent') as string,
        our_score: Number(fd.get('our_score')),
        their_score: Number(fd.get('their_score')),
        formation_id: (fd.get('formation_id') as string) || null,
        season_id: (fd.get('season_id') as string) || null,
        note: (fd.get('note') as string) || undefined,
        players: selectedPlayers,
      })
    )
  }

  const formationOptions = [
    { value: '', label: '-- 선택 안함 --' },
    ...formations.map((f) => ({ value: f.id, label: `${f.name} (${f.scheme})` })),
  ]

  const activeSeason = seasons.find((s) => s.is_active)
  const seasonOptions = [
    { value: '', label: '-- 선택 안함 --' },
    ...seasons.map((s) => ({ value: s.id, label: s.name + (s.is_active ? ' (활성)' : '') })),
  ]

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
      <Input
        id="match_date"
        name="match_date"
        label="경기 날짜"
        type="date"
        required
        defaultValue={match?.match_date ?? new Date().toISOString().slice(0, 10)}
      />
      <Input
        id="opponent"
        name="opponent"
        label="상대 팀"
        required
        defaultValue={match?.opponent}
        placeholder="FC 서울"
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          id="our_score"
          name="our_score"
          label="우리 팀 득점"
          type="number"
          min={0}
          required
          defaultValue={match?.our_score ?? 0}
        />
        <Input
          id="their_score"
          name="their_score"
          label="상대 팀 득점"
          type="number"
          min={0}
          required
          defaultValue={match?.their_score ?? 0}
        />
      </div>
      {seasons.length > 0 && (
        <Select
          id="season_id"
          name="season_id"
          label="시즌"
          options={seasonOptions}
          defaultValue={match?.season_id ?? activeSeason?.id ?? ''}
        />
      )}
      <Select
        id="formation_id"
        name="formation_id"
        label="사용 포메이션"
        options={formationOptions}
        defaultValue={match?.formation_id ?? ''}
      />
      <div className="flex flex-col gap-1">
        <label htmlFor="note" className="text-sm font-medium text-gray-700">메모</label>
        <textarea
          id="note"
          name="note"
          rows={3}
          defaultValue={match?.note ?? ''}
          placeholder="경기 특이사항, 주요 장면 등..."
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
        />
      </div>

      {/* 출전 선수 선택 */}
      {players.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-gray-700">
            출전 선수 ({selectedPlayers.length}명 선택)
          </p>
          <div className="rounded-lg border border-gray-200 divide-y divide-gray-100 max-h-80 overflow-y-auto">
            {players.map((player) => {
              const selected = selectedPlayers.find((p) => p.player_id === player.id)
              const isChecked = !!selected
              return (
                <div key={player.id} className="px-3 py-2">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id={`player-${player.id}`}
                      checked={isChecked}
                      onChange={(e) => handlePlayerToggle(player.id, e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                    />
                    <label
                      htmlFor={`player-${player.id}`}
                      className="flex-1 text-sm font-medium text-gray-800 cursor-pointer select-none"
                    >
                      <span className="text-gray-400 mr-1">
                        {player.number != null ? `#${player.number}` : ''}
                      </span>
                      {player.name}
                      <span className="ml-1 text-xs text-gray-400">{player.position}</span>
                    </label>
                  </div>
                  {isChecked && (
                    <div className="mt-2 ml-7 flex gap-4">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-gray-500">골</span>
                        <input
                          type="number"
                          min={0}
                          value={selected.goals}
                          onChange={(e) =>
                            handleStatChange(player.id, 'goals', Number(e.target.value))
                          }
                          className="w-14 rounded border border-gray-300 px-2 py-1 text-sm text-center focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                        />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-gray-500">어시스트</span>
                        <input
                          type="number"
                          min={0}
                          value={selected.assists}
                          onChange={(e) =>
                            handleStatChange(player.id, 'assists', Number(e.target.value))
                          }
                          className="w-14 rounded border border-gray-300 px-2 py-1 text-sm text-center focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      <Button type="submit" disabled={isPending} className="w-full" size="lg">
        {isPending ? '저장 중...' : submitLabel}
      </Button>
    </form>
  )
}
