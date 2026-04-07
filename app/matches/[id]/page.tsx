import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { FormationViewer } from '@/components/formations/FormationViewer'
import { MatchReviewSection } from '@/components/matches/MatchReviewSection'
import { deleteMatch } from '@/lib/actions/match.actions'
import { upsertReview } from '@/lib/actions/review.actions'
import Link from 'next/link'
import type { Formation, Match, MatchReview, Player } from '@/lib/types'

interface Props { params: Promise<{ id: string }> }

const RESULT_LABEL = { win: '승리', draw: '무승부', loss: '패배' }
const RESULT_COLOR = { win: 'text-green-600', draw: 'text-yellow-600', loss: 'text-red-600' }

export default async function MatchDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const [
    { data: match },
    { data: matchPlayers },
    { data: allPlayers },
    { data: review },
  ] = await Promise.all([
    supabase.from('matches').select('*, formations(*)').eq('id', id).single(),
    supabase.from('match_players').select('*, players(*)').eq('match_id', id),
    supabase.from('players').select('*').order('name'),
    supabase.from('match_reviews').select('*, players(*)').eq('match_id', id).maybeSingle(),
  ])

  if (!match) notFound()

  const m = match as Match & { formations: Formation }

  return (
    <div>
      <PageHeader
        title={`vs ${m.opponent}`}
        action={
          <div className="flex gap-2">
            <Link href={`/matches/${id}/edit`}>
              <Button variant="secondary">편집</Button>
            </Link>
            <form action={async () => { 'use server'; await deleteMatch(id) }}>
              <Button variant="danger" type="submit">삭제</Button>
            </form>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score card */}
        <Card>
          <CardBody>
            <p className="text-sm text-gray-500 mb-4">
              {new Date(m.match_date).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
            </p>
            <div className="flex items-center justify-center gap-6 py-4">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-500 mb-1">우리 팀</p>
                <p className="text-5xl font-bold text-gray-900">{m.our_score}</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-gray-300">:</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-500 mb-1">{m.opponent}</p>
                <p className="text-5xl font-bold text-gray-900">{m.their_score}</p>
              </div>
            </div>
            <p className={`text-center text-xl font-bold mt-2 ${RESULT_COLOR[m.result]}`}>
              {RESULT_LABEL[m.result]}
            </p>
            {m.note && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">{m.note}</p>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Formation */}
        {m.formations && (
          <Card>
            <CardBody>
              <h3 className="text-base font-semibold text-gray-900 mb-4">사용 포메이션</h3>
              <FormationViewer formation={m.formations} players={(allPlayers ?? []) as Player[]} />
            </CardBody>
          </Card>
        )}

        {/* Player stats */}
        {matchPlayers && matchPlayers.length > 0 && (
          <Card className="lg:col-span-2">
            <CardBody>
              <h3 className="text-base font-semibold text-gray-900 mb-4">출전 선수 ({matchPlayers.length}명)</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {matchPlayers.map((mp) => (
                  <div key={mp.id} className="flex items-center gap-2 p-2 rounded-lg bg-gray-50">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{mp.players?.name}</p>
                      <p className="text-xs text-gray-400">{mp.players?.position}</p>
                    </div>
                    <div className="text-xs flex gap-1">
                      {mp.goals > 0 && <span className="text-green-600 font-bold">⚽{mp.goals}</span>}
                      {mp.assists > 0 && <span className="text-blue-600 font-bold">🅰️{mp.assists}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {/* 경기 회고 */}
        <MatchReviewSection
          matchId={id}
          review={(review ?? null) as MatchReview | null}
          players={(allPlayers ?? []) as Player[]}
          action={upsertReview}
        />
      </div>
    </div>
  )
}
