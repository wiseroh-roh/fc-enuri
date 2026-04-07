import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { FormationViewer } from '@/components/formations/FormationViewer'
import { deleteFormation } from '@/lib/actions/formation.actions'
import Link from 'next/link'
import { Layout } from 'lucide-react'
import type { Formation, Player } from '@/lib/types'

export default async function FormationsPage() {
  const supabase = await createClient()

  const [{ data: formations }, { data: players }] = await Promise.all([
    supabase.from('formations').select('*').order('created_at', { ascending: false }),
    supabase.from('players').select('*'),
  ])

  return (
    <div>
      <PageHeader
        title="포메이션 관리"
        description={`저장된 포메이션 ${formations?.length ?? 0}개`}
        action={
          <Link href="/formations/new">
            <Button>+ 포메이션 추가</Button>
          </Link>
        }
      />

      {!formations?.length ? (
        <EmptyState
          title="저장된 포메이션이 없습니다"
          description="새 포메이션을 만들어 선수를 배치해보세요"
          icon={<Layout size={48} />}
          action={
            <Link href="/formations/new">
              <Button>첫 포메이션 만들기</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {(formations as Formation[]).map((formation, idx) => (
            <div
              key={formation.id}
              className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              style={{ animation: `cardIn 0.4s ease-out ${idx * 0.1}s both` }}
            >
              <FormationViewer formation={formation} players={(players ?? []) as Player[]} />
              <div className="flex gap-2 mt-4">
                <Link href={`/formations/${formation.id}/edit`} className="flex-1">
                  <Button variant="secondary" className="w-full" size="sm">편집</Button>
                </Link>
                <form action={async () => { 'use server'; await deleteFormation(formation.id) }}>
                  <Button variant="danger" size="sm" type="submit">삭제</Button>
                </form>
              </div>
            </div>
          ))}
          <style>{`
            @keyframes cardIn {
              from { opacity: 0; transform: translateY(20px); }
              to { opacity: 1; transform: translateY(0); }
            }
          `}</style>
        </div>
      )}
    </div>
  )
}
