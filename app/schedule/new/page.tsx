import { Card, CardBody } from '@/components/ui/Card'
import { EventForm } from '@/components/schedule/EventForm'
import { createEvent } from '@/lib/actions/event.actions'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default function NewSchedulePage() {
  return (
    <div className="space-y-6 max-w-xl">
      <div className="flex items-center gap-3">
        <Link
          href="/schedule"
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ChevronLeft size={16} />
          일정 목록
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">일정 추가</h1>
        <p className="text-sm text-gray-500 mt-1">새 훈련, 경기, 회의 일정을 등록합니다</p>
      </div>

      <Card>
        <CardBody>
          <EventForm action={createEvent} submitLabel="일정 추가" />
        </CardBody>
      </Card>
    </div>
  )
}
