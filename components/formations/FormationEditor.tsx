'use client'

import { useState, useTransition } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { FORMATION_SCHEMES, initFormationPositions } from '@/lib/formations/presets'
import type { Formation, FormationSlot, Player } from '@/lib/types'
import { User, MousePointerClick, GripVertical } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { FormationInfoPanel } from './FormationInfoPanel'

interface FormationEditorProps {
  players: Player[]
  formation?: Formation
  onSave: (data: { name: string; scheme: string; positions: FormationSlot[] }) => Promise<void>
}

export function FormationEditor({ players, formation, onSave }: FormationEditorProps) {
  const [name, setName] = useState(formation?.name ?? '')
  const [scheme, setScheme] = useState(formation?.scheme ?? '4-3-3')
  const [positions, setPositions] = useState<FormationSlot[]>(
    formation?.positions ?? initFormationPositions('4-3-3')
  )
  const [draggingPlayerId, setDraggingPlayerId] = useState<string | null>(null)
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSchemeChange(newScheme: string) {
    if (
      positions.some((p) => p.player_id) &&
      !confirm('포메이션을 변경하면 배치된 선수가 초기화됩니다. 계속하시겠습니까?')
    ) return
    setScheme(newScheme)
    setPositions(initFormationPositions(newScheme))
    setSelectedPlayerId(null)
  }

  // 드래그앤드롭
  function handleDropOnSlot(slotIndex: number) {
    if (!draggingPlayerId) return
    setPositions((prev) =>
      prev.map((p, i) => {
        if (p.player_id === draggingPlayerId) return { ...p, player_id: null }
        if (i === slotIndex) return { ...p, player_id: draggingPlayerId }
        return p
      })
    )
    setDraggingPlayerId(null)
  }

  // 클릭 배치: 벤치 선수 선택 → 슬롯 클릭
  function handleSlotClick(slotIndex: number) {
    const slot = positions[slotIndex]

    if (selectedPlayerId) {
      // 선수가 선택된 상태 → 해당 슬롯에 배치
      setPositions((prev) =>
        prev.map((p, i) => {
          if (p.player_id === selectedPlayerId) return { ...p, player_id: null } // 기존 위치 제거
          if (i === slotIndex) return { ...p, player_id: selectedPlayerId }
          return p
        })
      )
      setSelectedPlayerId(null)
    } else if (slot.player_id) {
      // 슬롯에 선수 있고 선택된 선수 없으면 → 선수 제거
      setPositions((prev) => prev.map((p, i) => i === slotIndex ? { ...p, player_id: null } : p))
    }
  }

  function handleBenchPlayerClick(playerId: string) {
    setSelectedPlayerId((prev) => prev === playerId ? null : playerId)
  }

  const assignedIds = new Set(positions.map((p) => p.player_id).filter(Boolean))
  const benchPlayers = players.filter((p) => !assignedIds.has(p.id))
  const assignedCount = assignedIds.size

  function handleSubmit() {
    if (!name.trim()) { alert('포메이션 이름을 입력하세요'); return }
    startTransition(() => onSave({ name, scheme, positions }))
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Top controls */}
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-48">
          <Input
            label="포메이션 이름"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="예) vs 서울 FC - 1라운드"
            required
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-gray-700">포메이션</span>
          <div className="flex gap-2 flex-wrap">
            {FORMATION_SCHEMES.map((s) => (
              <button
                key={s}
                onClick={() => handleSchemeChange(s)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                  scheme === s
                    ? 'bg-green-600 text-white border-green-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-green-400'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <Button onClick={handleSubmit} disabled={isPending}>
          {isPending ? '저장 중...' : '저장'}
        </Button>
      </div>

      {/* 포메이션 설명 & 애니메이션 */}
      <FormationInfoPanel scheme={scheme} />

      {/* 사용 방법 안내 */}
      <div className="flex gap-3 text-xs text-gray-500 bg-blue-50 border border-blue-100 rounded-lg px-4 py-2.5">
        <span className="flex items-center gap-1.5">
          <MousePointerClick size={14} className="text-blue-500" />
          벤치 선수 클릭 → 필드 슬롯 클릭으로 배치
        </span>
        <span className="text-gray-300">|</span>
        <span className="flex items-center gap-1.5">
          <GripVertical size={14} className="text-blue-500" />
          드래그앤드롭도 지원
        </span>
        <span className="text-gray-300">|</span>
        <span>배치된 선수 클릭 → 제거</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Pitch */}
        <div
          className="relative rounded-xl overflow-hidden flex-shrink-0"
          style={{ aspectRatio: '7/10', background: '#2d7a3a', width: '100%', maxWidth: 420 }}
          onClick={() => selectedPlayerId && setSelectedPlayerId(null)}
        >
          {/* Field markings */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-2 border-white/30" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white/40" />
            <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-white/30" />
            <div className="absolute top-4 left-1/4 right-1/4 h-[18%] border-2 border-white/30 border-b-0" />
            <div className="absolute bottom-4 left-1/4 right-1/4 h-[18%] border-2 border-white/30 border-t-0" />
          </div>

          {/* Player slots */}
          {positions.map((pos, idx) => {
            const assignedPlayer = pos.player_id ? players.find((p) => p.id === pos.player_id) : null
            const isClickTarget = !!selectedPlayerId && !assignedPlayer

            return (
              <div
                key={idx}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group"
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.stopPropagation(); handleDropOnSlot(idx) }}
                onClick={(e) => { e.stopPropagation(); handleSlotClick(idx) }}
              >
                {/* 클릭 타겟 표시 */}
                {isClickTarget && (
                  <div className="absolute inset-0 -m-2 rounded-full animate-ping bg-yellow-400/40 pointer-events-none" />
                )}

                <div className={`
                  relative w-10 h-10 rounded-full flex items-center justify-center overflow-hidden
                  transition-all duration-150 cursor-pointer shadow-md
                  ${assignedPlayer
                    ? 'bg-white/20 border-2 border-white/80 hover:border-red-400 hover:scale-110'
                    : isClickTarget
                      ? 'bg-yellow-400/30 border-2 border-yellow-400 scale-110'
                      : 'bg-white/10 border-2 border-white/40 hover:border-white/80 hover:bg-white/20'
                  }
                `}>
                  {assignedPlayer?.photo_url ? (
                    <Image src={assignedPlayer.photo_url} alt={assignedPlayer.name} fill className="object-cover" />
                  ) : assignedPlayer ? (
                    <span className="text-white text-xs font-bold">{assignedPlayer.name.slice(0, 2)}</span>
                  ) : (
                    <User size={14} className={isClickTarget ? 'text-yellow-300' : 'text-white/40'} />
                  )}
                </div>

                <span className={`
                  mt-0.5 text-[10px] font-medium drop-shadow px-1 rounded whitespace-nowrap
                  ${assignedPlayer ? 'text-white bg-black/30' : isClickTarget ? 'text-yellow-200 bg-black/40' : 'text-white/60 bg-black/20'}
                `}>
                  {assignedPlayer ? assignedPlayer.name : pos.slot}
                </span>

                {assignedPlayer && (
                  <span className="absolute -top-1 -right-1 hidden group-hover:flex w-4 h-4 items-center justify-center rounded-full bg-red-500 text-white text-[9px] font-bold z-10 pointer-events-none">
                    ✕
                  </span>
                )}
              </div>
            )
          })}

          {/* 배치 현황 */}
          <div className="absolute bottom-2 right-2 text-[10px] text-white/60 bg-black/30 px-2 py-0.5 rounded-full">
            {assignedCount} / {positions.length}
          </div>
        </div>

        {/* Bench list */}
        <div className="flex-1 flex flex-col gap-2 min-w-0">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-700">
              벤치
              <span className="ml-1.5 text-xs font-normal text-gray-400">({benchPlayers.length}명)</span>
            </p>
            {selectedPlayerId && (
              <span className="text-xs text-green-600 font-medium animate-pulse">
                ✓ 선수 선택됨 — 필드 슬롯을 클릭하세요
              </span>
            )}
          </div>

          {players.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center">
              <p className="text-sm text-gray-500 mb-3">등록된 선수가 없습니다</p>
              <Link href="/players/new">
                <Button size="sm" variant="secondary">선수 추가하러 가기</Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[500px] pr-1">
              {benchPlayers.map((player) => {
                const isSelected = selectedPlayerId === player.id
                return (
                  <div
                    key={player.id}
                    draggable
                    onDragStart={() => { setDraggingPlayerId(player.id); setSelectedPlayerId(null) }}
                    onDragEnd={() => setDraggingPlayerId(null)}
                    onClick={() => handleBenchPlayerClick(player.id)}
                    className={`
                      flex items-center gap-2 rounded-lg border p-2 cursor-pointer transition-all select-none
                      ${isSelected
                        ? 'border-green-500 bg-green-50 shadow-sm ring-1 ring-green-400'
                        : 'border-gray-200 bg-white hover:border-green-400 hover:bg-gray-50'
                      }
                    `}
                  >
                    <div className="relative w-8 h-8 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0">
                      {player.photo_url ? (
                        <Image src={player.photo_url} alt={player.name} fill className="object-cover" />
                      ) : (
                        <User size={16} className="text-gray-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-gray-900 truncate">{player.name}</p>
                      <p className="text-[10px] text-gray-500">{player.position}</p>
                    </div>
                    {player.number !== null && (
                      <span className="text-xs font-bold text-gray-400 flex-shrink-0">#{player.number}</span>
                    )}
                    {isSelected && (
                      <span className="text-green-600 text-xs font-bold flex-shrink-0">✓</span>
                    )}
                  </div>
                )
              })}

              {benchPlayers.length === 0 && players.length > 0 && (
                <div className="text-xs text-gray-400 py-6 text-center rounded-lg border border-dashed border-gray-200">
                  모든 선수가 필드에 배치되었습니다
                </div>
              )}
            </div>
          )}

          {/* 배치된 선수 목록 */}
          {assignedCount > 0 && (
            <div className="mt-2">
              <p className="text-xs font-semibold text-gray-500 mb-1.5">
                필드 배치 ({assignedCount}명)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {positions
                  .filter((p) => p.player_id)
                  .map((p) => {
                    const player = players.find((pl) => pl.id === p.player_id)
                    return player ? (
                      <span
                        key={p.player_id}
                        className="inline-flex items-center gap-1 rounded-full bg-green-100 text-green-800 text-xs px-2 py-0.5 cursor-pointer hover:bg-red-100 hover:text-red-700 transition-colors"
                        onClick={() => {
                          setPositions((prev) => prev.map((pos) =>
                            pos.player_id === player.id ? { ...pos, player_id: null } : pos
                          ))
                        }}
                        title="클릭하여 제거"
                      >
                        <span className="text-[10px] text-green-600">{p.slot}</span>
                        {player.name}
                      </span>
                    ) : null
                  })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
