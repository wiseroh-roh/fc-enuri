import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/layout/PageHeader'
import { PlayerStatusBadge } from '@/components/players/PlayerStatusBadge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { deletePlayer } from '@/lib/actions/player.actions'
import Image from 'next/image'
import Link from 'next/link'
import { User } from 'lucide-react'
import type { Player, AttendanceStatus } from '@/lib/types'

interface Props { params: Promise<{ id: string }> }

export default async function PlayerDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: player } = await supabase
    .from('players')
    .select('*')
    .eq('id', id)
    .single()

  if (!player) notFound()

  const [{ data: matchPlayers }, { data: attendanceRecords }] = await Promise.all([
    supabase
      .from('match_players')
      .select('*, matches(match_date, opponent, our_score, their_score, result)')
      .eq('player_id', id)
      .order('matches(match_date)', { ascending: false }),
    supabase
      .from('attendance')
      .select('*')
      .eq('player_id', id),
  ])

  const totalGoals = matchPlayers?.reduce((s, mp) => s + mp.goals, 0) ?? 0
  const totalAssists = matchPlayers?.reduce((s, mp) => s + mp.assists, 0) ?? 0

  // 출석 통계 계산
  const attendanceStats: Record<AttendanceStatus, number> = {
    present: 0,
    late: 0,
    absent: 0,
    excused: 0,
  }
  for (const r of attendanceRecords ?? []) {
    attendanceStats[r.status as AttendanceStatus]++
  }
  const totalAttendance = attendanceRecords?.length ?? 0
  const attendanceRate =
    totalAttendance > 0
      ? Math.round(((attendanceStats.present + attendanceStats.late) / totalAttendance) * 100)
      : null

  return (
    <div>
      <PageHeader
        title={player.name}
        action={
          <div className="flex gap-2">
            <Link href={`/players/${id}/edit`}>
              <Button variant="secondary">편집</Button>
            </Link>
            <form action={async () => { 'use server'; await deletePlayer(id) }}>
              <Button variant="danger" type="submit">삭제</Button>
            </form>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Player info */}
        <Card>
          <CardBody className="flex flex-col items-center text-center gap-4">
            <div className="relative h-32 w-32 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
              {player.photo_url ? (
                <Image src={player.photo_url} alt={player.name} fill className="object-cover" />
              ) : (
                <User size={56} className="text-gray-300" />
              )}
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-1">
                {player.number !== null && (
                  <span className="text-xl font-bold text-gray-400">#{player.number}</span>
                )}
                <h2 className="text-xl font-bold text-gray-900">{player.name}</h2>
              </div>
              <div className="flex items-center justify-center gap-2">
                <span className="bg-gray-100 text-gray-700 text-sm font-medium px-2.5 py-0.5 rounded-full">
                  {player.position}
                </span>
                <PlayerStatusBadge status={player.status as Player['status']} />
              </div>
            </div>

            {/* 출석률 */}
            {attendanceRate !== null && (
              <div className="w-full pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-400 mb-1.5 text-center">출석률</p>
                <p className="text-2xl font-bold text-center text-gray-900">{attendanceRate}%</p>
                <div className="flex justify-center gap-3 mt-2 flex-wrap">
                  <span className="text-xs text-green-600 font-medium">출석 {attendanceStats.present}</span>
                  <span className="text-xs text-yellow-600 font-medium">지각 {attendanceStats.late}</span>
                  <span className="text-xs text-red-600 font-medium">결석 {attendanceStats.absent}</span>
                  <span className="text-xs text-gray-500 font-medium">공결 {attendanceStats.excused}</span>
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Stats */}
        <Card className="lg:col-span-2">
          <CardBody>
            <h3 className="text-base font-semibold text-gray-900 mb-4">경기 기록</h3>
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900">{matchPlayers?.length ?? 0}</p>
                <p className="text-sm text-gray-500">출전</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">{totalGoals}</p>
                <p className="text-sm text-gray-500">골</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">{totalAssists}</p>
                <p className="text-sm text-gray-500">어시스트</p>
              </div>
            </div>
            {matchPlayers && matchPlayers.length > 0 ? (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-500">최근 출전 경기</p>
                {matchPlayers.slice(0, 5).map((mp) => (
                  <div key={mp.id} className="flex items-center justify-between text-sm py-1.5 border-b border-gray-50 last:border-0">
                    <div>
                      <span className="font-medium text-gray-800">vs {mp.matches?.opponent}</span>
                      <span className="text-gray-400 ml-2">
                        {mp.matches?.match_date && new Date(mp.matches.match_date).toLocaleDateString('ko-KR')}
                      </span>
                    </div>
                    <div className="flex gap-3 text-xs">
                      {mp.goals > 0 && <span className="text-green-600 font-medium">⚽ {mp.goals}</span>}
                      {mp.assists > 0 && <span className="text-blue-600 font-medium">🅰️ {mp.assists}</span>}
                      <span className={`font-bold ${
                        mp.matches?.result === 'win' ? 'text-green-600' :
                        mp.matches?.result === 'draw' ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {mp.matches?.our_score}:{mp.matches?.their_score}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">출전 기록이 없습니다</p>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
