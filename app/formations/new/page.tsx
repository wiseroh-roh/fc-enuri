import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/layout/PageHeader'
import { FormationEditor } from '@/components/formations/FormationEditor'
import { createFormation } from '@/lib/actions/formation.actions'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import type { Player } from '@/lib/types'

export default async function NewFormationPage() {
  const supabase = await createClient()
  const { data: players } = await supabase
    .from('players')
    .select('*')
    .eq('status', 'active')

  return (
    <div>
      <PageHeader
        title="새 포메이션"
        action={
          <Link href="/formations">
            <Button variant="secondary">취소</Button>
          </Link>
        }
      />
      <FormationEditor players={(players ?? []) as Player[]} onSave={createFormation} />
    </div>
  )
}
