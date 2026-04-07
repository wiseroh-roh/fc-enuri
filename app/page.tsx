import { createClient } from '@/lib/supabase/server'
import { computeStats } from '@/lib/utils/stats'
import { Card, CardBody } from '@/components/ui/Card'
import { RecentForm } from '@/components/matches/RecentForm'
import { WinRateChart } from '@/components/matches/WinRateChart'
import Link from 'next/link'
import type { Match, CalendarEvent } from '@/lib/types'

const EVENT_TYPE_LABELS: Record<string, string> = {
  training: '훈련',
  match: '경기',
  meeting: '회의',
}

const EVENT_TYPE_COLORS: Record<string, string> = {
  training: 'bg-green-100 text-green-700',
  match: 'bg-blue-100 text-blue-700',
  meeting: 'bg-purple-100 text-purple-700',
}

export default async function DashboardPage() {
  const supabase = await createClient()

  const [{ data: players }, { data: matches }, { data: formations }, { data: upcomingEvents }] = await Promise.all([
    supabase.from('players').select('*'),
    supabase.from('matches').select('*, formations(name, scheme)').order('match_date', { ascending: false }),
    supabase.from('formations').select('*'),
    supabase
      .from('events')
      .select('*')
      .gte('start_at', new Date().toISOString())
      .order('start_at', { ascending: true })
      .limit(3),
  ])

  const stats = computeStats((matches ?? []) as Match[])
  const activePlayers = (players ?? []).filter((p) => p.status === 'active').length
  const recentMatches = (matches ?? []).slice(0, 3) as Match[]
  const nextEvents = (upcomingEvents ?? []) as CalendarEvent[]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>
        <p className="text-sm text-gray-500 mt-1">팀 현황을 한눈에 확인하세요</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardBody>
            <p className="text-sm text-gray-500">전체 선수</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{players?.length ?? 0}</p>
            <p className="text-xs text-gray-400 mt-1">활성 {activePlayers}명</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-sm text-gray-500">전체 경기</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
            <p className="text-xs text-gray-400 mt-1">{stats.wins}승 {stats.draws}무 {stats.losses}패</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-sm text-gray-500">승률</p>
            <p className="text-3xl font-bold text-green-600 mt-1">{stats.winRate}%</p>
            <p className="text-xs text-gray-400 mt-1">연속 {stats.streak || '-'}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-sm text-gray-500">포메이션</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{formations?.length ?? 0}</p>
            <p className="text-xs text-gray-400 mt-1">저장된 전술</p>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Win rate chart */}
        <Card>
          <CardBody>
            <h2 className="text-base font-semibold text-gray-900 mb-4">승/무/패 현황</h2>
            <WinRateChart stats={stats} />
          </CardBody>
        </Card>

        {/* Recent form + matches */}
        <Card>
          <CardBody>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900">최근 경기 폼</h2>
              <Link href="/matches" className="text-sm text-green-600 hover:underline">전체 보기</Link>
            </div>
            <div className="mb-4">
              <RecentForm form={stats.form} />
            </div>
            <div className="space-y-1">
              {recentMatches.map((m) => (
                <Link key={m.id} href={`/matches/${m.id}`}>
                  <div className="flex items-center justify-between rounded-lg p-3 hover:bg-gray-50 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-gray-900">vs {m.opponent}</p>
                      <p className="text-xs text-gray-400">{new Date(m.match_date).toLocaleDateString('ko-KR')}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-gray-900">{m.our_score}:{m.their_score}</span>
                      <span className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold text-white ${
                        m.result === 'win' ? 'bg-green-500' : m.result === 'draw' ? 'bg-yellow-500' : 'bg-red-500'
                      }`}>
                        {m.result === 'win' ? 'W' : m.result === 'draw' ? 'D' : 'L'}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
              {recentMatches.length === 0 && (
                <p className="text-sm text-gray-400 py-4 text-center">경기 기록이 없습니다</p>
              )}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* 다음 일정 위젯 */}
      <Card>
        <CardBody>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">다음 일정</h2>
            <Link href="/schedule" className="text-sm text-green-600 hover:underline">전체 보기</Link>
          </div>
          {nextEvents.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">예정된 일정이 없습니다</p>
          ) : (
            <div className="space-y-2">
              {nextEvents.map((ev) => (
                <Link key={ev.id} href={`/schedule/${ev.id}/edit`}>
                  <div className="flex items-center gap-3 rounded-lg p-3 hover:bg-gray-50 transition-colors">
                    <span
                      className={`flex-shrink-0 inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        EVENT_TYPE_COLORS[ev.event_type] ?? 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {EVENT_TYPE_LABELS[ev.event_type] ?? ev.event_type}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{ev.title}</p>
                      {ev.location && (
                        <p className="text-xs text-gray-400 truncate">{ev.location}</p>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 flex-shrink-0">
                      {new Date(ev.start_at).toLocaleString('ko-KR', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Goal stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardBody>
            <p className="text-sm text-gray-500">총 득점</p>
            <p className="text-3xl font-bold text-green-600 mt-1">{stats.goalsFor}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-sm text-gray-500">총 실점</p>
            <p className="text-3xl font-bold text-red-600 mt-1">{stats.goalsAgainst}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-sm text-gray-500">골득실</p>
            <p className={`text-3xl font-bold mt-1 ${stats.goalDiff >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {stats.goalDiff >= 0 ? '+' : ''}{stats.goalDiff}
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
