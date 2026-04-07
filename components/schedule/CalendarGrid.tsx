'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { CalendarEvent } from '@/lib/types'

interface CalendarGridProps {
  events: CalendarEvent[]
  year: number
  month: number
}

const EVENT_COLORS: Record<string, string> = {
  training: 'bg-green-500',
  match: 'bg-blue-500',
  meeting: 'bg-purple-500',
}

const EVENT_TEXT_COLORS: Record<string, string> = {
  training: 'text-green-700 bg-green-50 border-green-200',
  match: 'text-blue-700 bg-blue-50 border-blue-200',
  meeting: 'text-purple-700 bg-purple-50 border-purple-200',
}

const EVENT_LABELS: Record<string, string> = {
  training: '훈련',
  match: '경기',
  meeting: '회의',
}

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토']

function formatTime(isoString: string) {
  const d = new Date(isoString)
  return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })
}

export function CalendarGrid({ events, year, month }: CalendarGridProps) {
  const router = useRouter()
  const [popupEvent, setPopupEvent] = useState<CalendarEvent | null>(null)

  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  // 해당 월의 첫째 날, 마지막 날
  const firstDay = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0)
  const startDow = firstDay.getDay() // 0=일
  const totalDays = lastDay.getDate()

  // 달력 셀 배열 (앞 빈칸 + 날짜)
  const cells: (number | null)[] = [
    ...Array(startDow).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ]
  // 6주 배열로 맞추기
  while (cells.length % 7 !== 0) cells.push(null)

  // 날짜별 이벤트 맵
  const eventsByDate: Record<string, CalendarEvent[]> = {}
  for (const ev of events) {
    const d = new Date(ev.start_at)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    if (!eventsByDate[key]) eventsByDate[key] = []
    eventsByDate[key].push(ev)
  }

  function navigate(dir: number) {
    let newMonth = month + dir
    let newYear = year
    if (newMonth < 1) { newMonth = 12; newYear-- }
    if (newMonth > 12) { newMonth = 1; newYear++ }
    router.push(`/schedule?year=${newYear}&month=${newMonth}`)
  }

  const weeks: (number | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7))
  }

  return (
    <div className="relative">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
          aria-label="이전 달"
        >
          &#8249;
        </button>
        <h2 className="text-lg font-bold text-gray-900">
          {year}년 {month}월
        </h2>
        <button
          onClick={() => navigate(1)}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
          aria-label="다음 달"
        >
          &#8250;
        </button>
      </div>

      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_NAMES.map((d, i) => (
          <div
            key={d}
            className={`py-2 text-center text-xs font-semibold ${
              i === 0 ? 'text-red-500' : i === 6 ? 'text-blue-500' : 'text-gray-500'
            }`}
          >
            {d}
          </div>
        ))}
      </div>

      {/* 날짜 그리드 */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 divide-x divide-gray-100">
            {week.map((day, di) => {
              const dateKey = day
                ? `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                : null
              const dayEvents = dateKey ? (eventsByDate[dateKey] ?? []) : []
              const isToday = dateKey === todayStr
              const isLastRow = wi === weeks.length - 1

              return (
                <div
                  key={di}
                  className={`min-h-[80px] p-1 ${wi < weeks.length - 1 ? 'border-b border-gray-100' : ''} ${
                    !day ? 'bg-gray-50' : 'bg-white'
                  }`}
                >
                  {day && (
                    <>
                      {/* 날짜 숫자 */}
                      <div className="flex justify-end mb-1">
                        <span
                          className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full ${
                            isToday
                              ? 'bg-green-600 text-white'
                              : di === 0
                              ? 'text-red-500'
                              : di === 6
                              ? 'text-blue-500'
                              : 'text-gray-700'
                          }`}
                        >
                          {day}
                        </span>
                      </div>

                      {/* 이벤트 뱃지 */}
                      <div className="space-y-0.5">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <button
                            key={ev.id}
                            onClick={(e) => {
                              e.stopPropagation()
                              setPopupEvent(popupEvent?.id === ev.id ? null : ev)
                            }}
                            className={`w-full text-left text-[10px] font-medium px-1 py-0.5 rounded truncate border ${
                              EVENT_TEXT_COLORS[ev.event_type] ?? 'text-gray-700 bg-gray-50 border-gray-200'
                            } leading-tight`}
                          >
                            {ev.title}
                          </button>
                        ))}
                        {dayEvents.length > 3 && (
                          <p className="text-[10px] text-gray-400 px-1">+{dayEvents.length - 3}개</p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {/* 범례 */}
      <div className="flex items-center gap-4 mt-3">
        {(['training', 'match', 'meeting'] as const).map((type) => (
          <div key={type} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${EVENT_COLORS[type]}`} />
            <span className="text-xs text-gray-500">{EVENT_LABELS[type]}</span>
          </div>
        ))}
      </div>

      {/* 팝업 */}
      {popupEvent && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setPopupEvent(null)}
          />
          <div className="fixed z-20 bottom-4 right-4 w-72 bg-white rounded-xl shadow-lg border border-gray-200 p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-0.5 ${
                    EVENT_COLORS[popupEvent.event_type] ?? 'bg-gray-400'
                  }`}
                />
                <span className="font-semibold text-gray-900 text-sm">{popupEvent.title}</span>
              </div>
              <button
                onClick={() => setPopupEvent(null)}
                className="text-gray-400 hover:text-gray-600 text-lg leading-none ml-2"
              >
                &times;
              </button>
            </div>
            <div className="space-y-1 text-xs text-gray-600">
              <p>
                <span className="font-medium">유형:</span>{' '}
                {EVENT_LABELS[popupEvent.event_type] ?? popupEvent.event_type}
              </p>
              <p>
                <span className="font-medium">시작:</span>{' '}
                {new Date(popupEvent.start_at).toLocaleString('ko-KR')}
              </p>
              {popupEvent.end_at && (
                <p>
                  <span className="font-medium">종료:</span>{' '}
                  {new Date(popupEvent.end_at).toLocaleString('ko-KR')}
                </p>
              )}
              {popupEvent.location && (
                <p>
                  <span className="font-medium">장소:</span> {popupEvent.location}
                </p>
              )}
              {popupEvent.note && (
                <p>
                  <span className="font-medium">메모:</span> {popupEvent.note}
                </p>
              )}
            </div>
            <div className="flex gap-2 mt-3">
              <a
                href={`/schedule/${popupEvent.id}/edit`}
                className="flex-1 text-center text-xs px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors font-medium"
              >
                수정
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
