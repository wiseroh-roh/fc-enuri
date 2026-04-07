import { createClient } from '@/lib/supabase/server'
import { Card, CardBody } from '@/components/ui/Card'
import { EventForm } from '@/components/schedule/EventForm'
import { updateEvent } from '@/lib/actions/event.actions'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import type { CalendarEvent } from '@/lib/types'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditSchedulePage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: event } = await supabase
    .from('events')
    .select('*')
    .eq('id', id)
    .single()

  if (!event) notFound()

  const calendarEvent = event as CalendarEvent

  async function handleUpdate(data: {
    title: string
    event_type: string
    start_at: string
    end_at?: string
    location?: string
    note?: string
  }) {
    'use server'
    await updateEvent(id, data)
  }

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
        <h1 className="text-2xl font-bold text-gray-900">일정 수정</h1>
        <p className="text-sm text-gray-500 mt-1">일정 정보를 수정합니다</p>
      </div>

      <Card>
        <CardBody>
          <EventForm event={calendarEvent} action={handleUpdate} submitLabel="수정 완료" />
        </CardBody>
      </Card>
    </div>
  )
}
