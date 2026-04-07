import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/layout/PageHeader'
import { MatchForm } from '@/components/matches/MatchForm'
import { createMatch } from '@/lib/actions/match.actions'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import type { Formation, Player, Season } from '@/lib/types'

export default async function NewMatchPage() {
  const supabase = await createClient()
  const [{ data: formations }, { data: players }, { data: seasons }] = await Promise.all([
    supabase.from('formations').select('*').order('created_at', { ascending: false }),
    supabase.from('players').select('*').eq('status', 'active').order('name'),
    supabase.from('seasons').select('*').order('created_at', { ascending: false }),
  ])

  return (
    <div>
      <PageHeader
        title="경기 기록 추가"
        action={
          <Link href="/matches">
            <Button variant="secondary">취소</Button>
          </Link>
        }
      />
      <MatchForm
        formations={(formations ?? []) as Formation[]}
        seasons={(seasons ?? []) as Season[]}
        players={(players ?? []) as Player[]}
        action={createMatch}
        submitLabel="경기 추가"
      />
    </div>
  )
}
