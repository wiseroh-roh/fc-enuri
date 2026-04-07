import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { AttendanceChecker } from '@/components/schedule/AttendanceChecker'
import Link from 'next/link'
import { deleteEvent } from '@/lib/actions/event.actions'
import type { EventType } from '@/lib/types'
import { Calendar, MapPin, FileText, Clock } from 'lucide-react'

interface Props {
  params: Promise<{ id: string }>
}

const EVENT_TYPE_LABEL: Record<EventType, string> = {
  training: '훈련',
  match: '경기',
  meeting: '미팅',
}

const EVENT_TYPE_COLOR: Record<EventType, string> = {
  training: 'bg-blue-100 text-blue-800',
  match: 'bg-green-100 text-green-800',
  meeting: 'bg-purple-100 text-purple-800',
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default async function ScheduleDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: event } = await supabase
    .from('events')
    .select('*')
    .eq('id', id)
    .single()

  if (!event) notFound()

  const [{ data: attendance }, { data: players }] = await Promise.all([
    supabase
      .from('attendance')
      .select('*, players(*)')
      .eq('event_id', id),
    supabase
      .from('players')
      .select('*')
      .eq('status', 'active')
      .order('number', { ascending: true }),
  ])

  const eventType = event.event_type as EventType

  return (
    <div>
      <PageHeader
        title={event.title}
        action={
          <div className="flex gap-2">
            <Link href={`/schedule/${id}/edit`}>
              <Button variant="secondary">편집</Button>
            </Link>
            <form action={async () => { 'use server'; await deleteEvent(id) }}>
              <Button variant="danger" type="submit">삭제</Button>
            </form>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 이벤트 정보 카드 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900">일정 정보</h3>
              <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${EVENT_TYPE_COLOR[eventType]}`}>
                {EVENT_TYPE_LABEL[eventType]}
              </span>
            </div>
          </CardHeader>
          <CardBody>
            <dl className="space-y-3">
              <div className="flex items-start gap-2.5">
                <Calendar size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <dt className="text-xs text-gray-400 mb-0.5">시작</dt>
                  <dd className="text-sm text-gray-800">{formatDateTime(event.start_at)}</dd>
                </div>
              </div>

              {event.end_at && (
                <div className="flex items-start gap-2.5">
                  <Clock size={16} className="text-gray-400 mt-0.5 shrink-0" />
                  <div>
                    <dt className="text-xs text-gray-400 mb-0.5">종료</dt>
                    <dd className="text-sm text-gray-800">{formatDateTime(event.end_at)}</dd>
                  </div>
                </div>
              )}

              {event.location && (
                <div className="flex items-start gap-2.5">
                  <MapPin size={16} className="text-gray-400 mt-0.5 shrink-0" />
                  <div>
                    <dt className="text-xs text-gray-400 mb-0.5">장소</dt>
                    <dd className="text-sm text-gray-800">{event.location}</dd>
                  </div>
                </div>
              )}

              {event.note && (
                <div className="flex items-start gap-2.5">
                  <FileText size={16} className="text-gray-400 mt-0.5 shrink-0" />
                  <div>
                    <dt className="text-xs text-gray-400 mb-0.5">메모</dt>
                    <dd className="text-sm text-gray-800 whitespace-pre-wrap">{event.note}</dd>
                  </div>
                </div>
              )}
            </dl>
          </CardBody>
        </Card>

        {/* 출석 체크 */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <h3 className="text-base font-semibold text-gray-900">출석 체크</h3>
          </CardHeader>
          <CardBody>
            <AttendanceChecker
              eventId={id}
              players={players ?? []}
              initialAttendance={attendance ?? []}
            />
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
