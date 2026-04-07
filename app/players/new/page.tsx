import { PlayerForm } from '@/components/players/PlayerForm'
import { PageHeader } from '@/components/layout/PageHeader'
import { createPlayer } from '@/lib/actions/player.actions'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'

export default function NewPlayerPage() {
  return (
    <div>
      <PageHeader
        title="선수 추가"
        action={
          <Link href="/players">
            <Button variant="secondary">취소</Button>
          </Link>
        }
      />
      <PlayerForm action={createPlayer} submitLabel="선수 추가" />
    </div>
  )
}
