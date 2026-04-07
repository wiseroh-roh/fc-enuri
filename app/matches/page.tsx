import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { MatchCard } from '@/components/matches/MatchCard'
import { WinRateChart } from '@/components/matches/WinRateChart'
import { RecentForm } from '@/components/matches/RecentForm'
import { SeasonFilter } from '@/components/matches/SeasonFilter'
import { Card, CardBody } from '@/components/ui/Card'
import { computeStats } from '@/lib/utils/stats'
import Link from 'next/link'
import { Trophy } from 'lucide-react'
import { Suspense } from 'react'
import type { Match, Season } from '@/lib/types'

interface Props {
  searchParams: Promise<{ season?: string }>
}

export default async function MatchesPage({ searchParams }: Props) {
  const { season: seasonId } = await searchParams
  const supabase = await createClient()

  const [{ data: allMatches }, { data: seasons }] = await Promise.all([
    supabase
      .from('matches')
      .select('*, formations(name, scheme), seasons(name)')
      .order('match_date', { ascending: false }),
    supabase
      .from('seasons')
      .select('*')
      .order('created_at', { ascending: false }),
  ])

  const matches = (allMatches ?? []) as Match[]
  const filteredMatches = seasonId
    ? matches.filter((m) => m.season_id === seasonId)
    : matches

  const stats = computeStats(filteredMatches)

  const currentSeason = seasonId
    ? (seasons ?? []).find((s) => s.id === seasonId) ?? null
    : null

  return (
    <div>
      <PageHeader
        title="경기 기록"
        description={`총 ${stats.total}경기${currentSeason ? ` · ${currentSeason.name}` : ''}`}
        action={
          <Link href="/matches/new">
            <Button>+ 경기 추가</Button>
          </Link>
        }
      />

      <Suspense>
        <SeasonFilter
          seasons={(seasons ?? []) as Season[]}
          currentSeasonId={seasonId ?? null}
        />
      </Suspense>

      {!filteredMatches.length ? (
        <EmptyState
          title="경기 기록이 없습니다"
          description={
            seasonId
              ? '이 시즌에 기록된 경기가 없습니다'
              : '경기 결과를 기록하여 팀 통계를 확인하세요'
          }
          icon={<Trophy size={48} />}
          action={
            <Link href="/matches/new">
              <Button>경기 기록하기</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Stats overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardBody>
                <WinRateChart stats={stats} />
              </CardBody>
            </Card>
            <Card className="lg:col-span-2">
              <CardBody>
                <h3 className="text-base font-semibold text-gray-900 mb-4">
                  {currentSeason ? `${currentSeason.name} 통계` : '전체 통계'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">전체 경기</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">승</p>
                    <p className="text-2xl font-bold text-green-600">{stats.wins}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">무</p>
                    <p className="text-2xl font-bold text-yellow-600">{stats.draws}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">패</p>
                    <p className="text-2xl font-bold text-red-600">{stats.losses}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">총 득점</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.goalsFor}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">총 실점</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.goalsAgainst}</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-sm text-gray-500 mb-2">최근 5경기 폼</p>
                  <RecentForm form={stats.form} />
                </div>
                {stats.streak && (
                  <p className="mt-3 text-sm text-gray-600">
                    현재 연속 기록: <span className="font-bold">{stats.streak}</span>
                  </p>
                )}
              </CardBody>
            </Card>
          </div>

          {/* Match list */}
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-3">경기 목록</h3>
            <div className="space-y-3">
              {filteredMatches.map((m) => (
                <MatchCard key={m.id} match={m} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
