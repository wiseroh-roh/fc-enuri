import { createClient } from '@/lib/supabase/server'
import { PlayerCard } from '@/components/players/PlayerCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import Link from 'next/link'
import { Users } from 'lucide-react'

export default async function PlayersPage() {
  const supabase = await createClient()
  const { data: players } = await supabase
    .from('players')
    .select('*')
    .order('number', { ascending: true, nullsFirst: false })

  const active = players?.filter((p) => p.status === 'active') ?? []
  const injured = players?.filter((p) => p.status === 'injured') ?? []
  const inactive = players?.filter((p) => p.status === 'inactive') ?? []

  return (
    <div>
      <PageHeader
        title="팀원 관리"
        description={`전체 ${players?.length ?? 0}명`}
        action={
          <Link href="/players/new">
            <Button>+ 선수 추가</Button>
          </Link>
        }
      />

      {!players?.length ? (
        <EmptyState
          title="등록된 선수가 없습니다"
          description="팀원을 추가하여 선수단을 구성하세요"
          icon={<Users size={48} />}
          action={
            <Link href="/players/new">
              <Button>첫 선수 추가하기</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          {active.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                활성 ({active.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {active.map((p) => <PlayerCard key={p.id} player={p} />)}
              </div>
            </section>
          )}
          {injured.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-yellow-600 uppercase tracking-wider mb-3">
                부상 ({injured.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {injured.map((p) => <PlayerCard key={p.id} player={p} />)}
              </div>
            </section>
          )}
          {inactive.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                비활성 ({inactive.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {inactive.map((p) => <PlayerCard key={p.id} player={p} />)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
