import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import { SeasonForm } from '@/components/seasons/SeasonForm'
import { createSeason } from '@/lib/actions/season.actions'

export default function NewSeasonPage() {
  return (
    <div>
      <PageHeader
        title="시즌 추가"
        action={
          <Link href="/seasons">
            <Button variant="secondary">취소</Button>
          </Link>
        }
      />
      <SeasonForm action={createSeason} submitLabel="시즌 추가" />
    </div>
  )
}
