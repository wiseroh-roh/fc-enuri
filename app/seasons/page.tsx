import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardBody } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import Link from 'next/link'
import { Calendar } from 'lucide-react'
import { setActiveSeason, deleteSeason } from '@/lib/actions/season.actions'
import type { Season, Match } from '@/lib/types'

function formatDate(dateStr: string | null) {
  if (!dateStr) return null
  return new Date(dateStr).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
}

function computeSeasonStats(matches: Match[]) {
  const wins = matches.filter((m) => m.result === 'win').length
  const draws = matches.filter((m) => m.result === 'draw').length
  const losses = matches.filter((m) => m.result === 'loss').length
  return { total: matches.length, wins, draws, losses }
}

export default async function SeasonsPage() {
  const supabase = await createClient()

  const { data: seasons } = await supabase
    .from('seasons')
    .select('*')
    .order('created_at', { ascending: false })

  const { data: allMatches } = await supabase
    .from('matches')
    .select('id, result, season_id')

  const matchesBySeason = (allMatches ?? []).reduce<Record<string, Match[]>>((acc, m) => {
    const sid = m.season_id ?? '__none__'
    if (!acc[sid]) acc[sid] = []
    acc[sid].push(m as Match)
    return acc
  }, {})

  return (
    <div>
      <PageHeader
        title="시즌 관리"
        description={`총 ${seasons?.length ?? 0}개 시즌`}
        action={
          <Link href="/seasons/new">
            <Button>+ 시즌 추가</Button>
          </Link>
        }
      />

      {!seasons?.length ? (
        <EmptyState
          title="시즌이 없습니다"
          description="시즌을 추가하여 경기 기록을 시즌 단위로 관리하세요"
          icon={<Calendar size={48} />}
          action={
            <Link href="/seasons/new">
              <Button>첫 시즌 추가하기</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {(seasons as Season[]).map((season) => {
            const seasonMatches = matchesBySeason[season.id] ?? []
            const stats = computeSeasonStats(seasonMatches)
            const startDate = formatDate(season.start_date)
            const endDate = formatDate(season.end_date)

            return (
              <Card key={season.id}>
                <CardBody>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-semibold text-gray-900 truncate">{season.name}</h3>
                        {season.is_active && (
                          <Badge variant="green">활성</Badge>
                        )}
                      </div>

                      {(startDate || endDate) && (
                        <p className="text-sm text-gray-500 mb-2">
                          {startDate ?? '미정'} ~ {endDate ?? '진행 중'}
                        </p>
                      )}

                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-gray-600">
                          <span className="font-medium text-gray-900">{stats.total}</span>경기
                        </span>
                        <span className="text-green-600 font-medium">{stats.wins}승</span>
                        <span className="text-yellow-600 font-medium">{stats.draws}무</span>
                        <span className="text-red-600 font-medium">{stats.losses}패</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!season.is_active && (
                        <form
                          action={async () => {
                            'use server'
                            await setActiveSeason(season.id)
                          }}
                        >
                          <Button type="submit" variant="secondary" size="sm">
                            활성 설정
                          </Button>
                        </form>
                      )}
                      <form
                        action={async () => {
                          'use server'
                          await deleteSeason(season.id)
                        }}
                      >
                        <Button type="submit" variant="danger" size="sm">
                          삭제
                        </Button>
                      </form>
                    </div>
                  </div>
                </CardBody>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
