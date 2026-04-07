import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/layout/PageHeader'
import { MatchForm } from '@/components/matches/MatchForm'
import { updateMatch } from '@/lib/actions/match.actions'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import type { Formation, Player, Season } from '@/lib/types'

interface Props { params: Promise<{ id: string }> }

export default async function EditMatchPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const [
    { data: match },
    { data: formations },
    { data: players },
    { data: matchPlayers },
    { data: seasons },
  ] = await Promise.all([
    supabase.from('matches').select('*').eq('id', id).single(),
    supabase.from('formations').select('*').order('created_at', { ascending: false }),
    supabase.from('players').select('*').eq('status', 'active').order('name'),
    supabase.from('match_players').select('*').eq('match_id', id),
    supabase.from('seasons').select('*').order('created_at', { ascending: false }),
  ])

  if (!match) notFound()

  const initialPlayers = (matchPlayers ?? []).map((mp) => ({
    player_id: mp.player_id as string,
    goals: mp.goals as number,
    assists: mp.assists as number,
  }))

  const action = async (data: Parameters<typeof updateMatch>[1]) => {
    'use server'
    await updateMatch(id, data)
  }

  return (
    <div>
      <PageHeader
        title="경기 편집"
        action={
          <Link href={`/matches/${id}`}>
            <Button variant="secondary">취소</Button>
          </Link>
        }
      />
      <MatchForm
        match={match}
        formations={(formations ?? []) as Formation[]}
        seasons={(seasons ?? []) as Season[]}
        players={(players ?? []) as Player[]}
        initialPlayers={initialPlayers}
        action={action}
        submitLabel="저장"
      />
    </div>
  )
}
