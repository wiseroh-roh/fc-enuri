import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/layout/PageHeader'
import { FormationEditor } from '@/components/formations/FormationEditor'
import { updateFormation } from '@/lib/actions/formation.actions'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import type { Formation, Player } from '@/lib/types'

interface Props { params: Promise<{ id: string }> }

export default async function EditFormationPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: formation }, { data: players }] = await Promise.all([
    supabase.from('formations').select('*').eq('id', id).single(),
    supabase.from('players').select('*').eq('status', 'active'),
  ])

  if (!formation) notFound()

  const action = async (data: Parameters<typeof updateFormation>[1]) => {
    'use server'
    await updateFormation(id, data)
  }

  return (
    <div>
      <PageHeader
        title="포메이션 편집"
        action={
          <Link href="/formations">
            <Button variant="secondary">취소</Button>
          </Link>
        }
      />
      <FormationEditor
        players={(players ?? []) as Player[]}
        formation={formation as Formation}
        onSave={action}
      />
    </div>
  )
}
