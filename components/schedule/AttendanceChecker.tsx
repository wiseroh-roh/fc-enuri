'use client'

import { useOptimistic, useTransition } from 'react'
import { upsertAttendance } from '@/lib/actions/attendance.actions'
import type { Player, Attendance, AttendanceStatus } from '@/lib/types'

interface Props {
  eventId: string
  players: Player[]
  initialAttendance: Attendance[]
}

const STATUS_CONFIG: Record<
  AttendanceStatus,
  { label: string; bg: string; text: string; ring: string }
> = {
  present: {
    label: '출석',
    bg: 'bg-green-100 hover:bg-green-200',
    text: 'text-green-800',
    ring: 'ring-green-500',
  },
  late: {
    label: '지각',
    bg: 'bg-yellow-100 hover:bg-yellow-200',
    text: 'text-yellow-800',
    ring: 'ring-yellow-500',
  },
  absent: {
    label: '결석',
    bg: 'bg-red-100 hover:bg-red-200',
    text: 'text-red-800',
    ring: 'ring-red-500',
  },
  excused: {
    label: '공결',
    bg: 'bg-gray-100 hover:bg-gray-200',
    text: 'text-gray-700',
    ring: 'ring-gray-400',
  },
}

const STATUS_ORDER: AttendanceStatus[] = ['present', 'late', 'absent', 'excused']

function buildInitialMap(
  players: Player[],
  initialAttendance: Attendance[]
): Record<string, AttendanceStatus> {
  const map: Record<string, AttendanceStatus> = {}
  for (const p of players) {
    const found = initialAttendance.find((a) => a.player_id === p.id)
    map[p.id] = found ? found.status : 'present'
  }
  return map
}

export function AttendanceChecker({ eventId, players, initialAttendance }: Props) {
  const [, startTransition] = useTransition()

  const [attendanceMap, updateOptimistic] = useOptimistic(
    buildInitialMap(players, initialAttendance),
    (state: Record<string, AttendanceStatus>, update: { playerId: string; status: AttendanceStatus }) => ({
      ...state,
      [update.playerId]: update.status,
    })
  )

  const counts = {
    present: 0,
    late: 0,
    absent: 0,
    excused: 0,
  }
  for (const status of Object.values(attendanceMap)) {
    counts[status]++
  }

  function handleStatusChange(playerId: string, status: AttendanceStatus) {
    startTransition(async () => {
      updateOptimistic({ playerId, status })
      await upsertAttendance(eventId, playerId, status)
    })
  }

  return (
    <div className="space-y-4">
      {/* 출석 현황 요약 */}
      <div className="flex flex-wrap gap-3 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-green-500" />
          <span className="text-sm text-gray-700">
            출석 <strong>{counts.present}</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-yellow-400" />
          <span className="text-sm text-gray-700">
            지각 <strong>{counts.late}</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-500" />
          <span className="text-sm text-gray-700">
            결석 <strong>{counts.absent}</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-gray-400" />
          <span className="text-sm text-gray-700">
            공결 <strong>{counts.excused}</strong>
          </span>
        </div>
      </div>

      {/* 선수별 출석 버튼 */}
      <div className="divide-y divide-gray-100">
        {players.map((player) => {
          const currentStatus = attendanceMap[player.id]
          return (
            <div
              key={player.id}
              className="flex items-center justify-between py-3"
            >
              <div className="flex items-center gap-2">
                {player.number !== null && (
                  <span className="text-xs font-semibold text-gray-400 w-6 text-right">
                    #{player.number}
                  </span>
                )}
                <div>
                  <p className="text-sm font-medium text-gray-900">{player.name}</p>
                  <p className="text-xs text-gray-400">{player.position}</p>
                </div>
              </div>
              <div className="flex gap-1.5">
                {STATUS_ORDER.map((status) => {
                  const cfg = STATUS_CONFIG[status]
                  const isActive = currentStatus === status
                  return (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(player.id, status)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${cfg.bg} ${cfg.text} ${
                        isActive ? `ring-2 ${cfg.ring} ring-offset-1` : ''
                      }`}
                    >
                      {cfg.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {players.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-6">등록된 선수가 없습니다</p>
      )}
    </div>
  )
}
