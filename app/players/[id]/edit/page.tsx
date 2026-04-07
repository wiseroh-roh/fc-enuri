import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/layout/PageHeader'
import { PlayerForm } from '@/components/players/PlayerForm'
import { updatePlayer } from '@/lib/actions/player.actions'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'

interface Props { params: Promise<{ id: string }> }

export default async function EditPlayerPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: player } = await supabase
    .from('players')
    .select('*')
    .eq('id', id)
    .single()

  if (!player) notFound()

  const action = async (formData: FormData) => {
    'use server'
    await updatePlayer(id, formData)
  }

  return (
    <div>
      <PageHeader
        title="선수 편집"
        action={
          <Link href={`/players/${id}`}>
            <Button variant="secondary">취소</Button>
          </Link>
        }
      />
      <PlayerForm player={player} action={action} submitLabel="저장" />
    </div>
  )
}
