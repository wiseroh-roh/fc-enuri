import { createClient } from '@/lib/supabase/server'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { CalendarGrid } from '@/components/schedule/CalendarGrid'
import { deleteEvent } from '@/lib/actions/event.actions'
import Link from 'next/link'
import type { CalendarEvent } from '@/lib/types'
import { CalendarDays } from 'lucide-react'

interface PageProps {
  searchParams: Promise<{ year?: string; month?: string }>
}

const EVENT_TYPE_LABELS: Record<string, string> = {
  training: '훈련',
  match: '경기',
  meeting: '회의',
}

const EVENT_TYPE_COLORS: Record<string, string> = {
  training: 'bg-green-100 text-green-700',
  match: 'bg-blue-100 text-blue-700',
  meeting: 'bg-purple-100 text-purple-700',
}

export default async function SchedulePage({ searchParams }: PageProps) {
  const params = await searchParams
  const now = new Date()
  const year = params.year ? parseInt(params.year) : now.getFullYear()
  const month = params.month ? parseInt(params.month) : now.getMonth() + 1

  const supabase = await createClient()

  // 해당 월의 시작/끝 UTC 범위
  const startOfMonth = new Date(year, month - 1, 1).toISOString()
  const endOfMonth = new Date(year, month, 0, 23, 59, 59).toISOString()

  const { data: events } = await supabase
    .from('events')
    .select('*')
    .gte('start_at', startOfMonth)
    .lte('start_at', endOfMonth)
    .order('start_at', { ascending: true })

  const calendarEvents = (events ?? []) as CalendarEvent[]

  return (
    <div className="space-y-6">
      {/* 페이지 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">일정 관리</h1>
          <p className="text-sm text-gray-500 mt-1">훈련, 경기, 회의 일정을 관리하세요</p>
        </div>
        <Link href="/schedule/new">
          <Button>+ 일정 추가</Button>
        </Link>
      </div>

      {/* 캘린더 */}
      <Card>
        <CardBody>
          <CalendarGrid events={calendarEvents} year={year} month={month} />
        </CardBody>
      </Card>

      {/* 월별 이벤트 목록 */}
      <div>
        <h2 className="text-base font-semibold text-gray-900 mb-3">
          {year}년 {month}월 일정 목록
          <span className="ml-2 text-sm font-normal text-gray-400">({calendarEvents.length}개)</span>
        </h2>

        {calendarEvents.length === 0 ? (
          <EmptyState
            title="이번 달 일정이 없습니다"
            description="새 일정을 추가해보세요"
            icon={<CalendarDays size={48} />}
            action={
              <Link href="/schedule/new">
                <Button>+ 일정 추가</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-2">
            {calendarEvents.map((ev) => (
              <Card key={ev.id}>
                <CardBody className="py-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="flex-shrink-0 mt-0.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                            EVENT_TYPE_COLORS[ev.event_type] ?? 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {EVENT_TYPE_LABELS[ev.event_type] ?? ev.event_type}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{ev.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {new Date(ev.start_at).toLocaleString('ko-KR', {
                            month: 'long',
                            day: 'numeric',
                            weekday: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                          {ev.end_at && (
                            <span>
                              {' '}~ {new Date(ev.end_at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          )}
                        </p>
                        {ev.location && (
                          <p className="text-xs text-gray-400 mt-0.5">장소: {ev.location}</p>
                        )}
                        {ev.note && (
                          <p className="text-xs text-gray-400 mt-0.5 truncate">메모: {ev.note}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Link href={`/schedule/${ev.id}/edit`}>
                        <Button variant="ghost" size="sm">수정</Button>
                      </Link>
                      <form
                        action={async () => {
                          'use server'
                          await deleteEvent(ev.id)
                        }}
                      >
                        <Button variant="danger" size="sm" type="submit">삭제</Button>
                      </form>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
