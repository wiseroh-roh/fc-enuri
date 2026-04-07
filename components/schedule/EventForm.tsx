'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import type { CalendarEvent } from '@/lib/types'

interface EventFormProps {
  event?: CalendarEvent
  action: (data: {
    title: string
    event_type: string
    start_at: string
    end_at?: string
    location?: string
    note?: string
  }) => Promise<void>
  submitLabel?: string
}

const EVENT_TYPE_OPTIONS = [
  { value: 'training', label: '훈련' },
  { value: 'match', label: '경기' },
  { value: 'meeting', label: '회의' },
]

function toDatetimeLocal(isoStr: string | null | undefined): string {
  if (!isoStr) return ''
  // ISO → datetime-local 형식 (YYYY-MM-DDTHH:mm)
  const d = new Date(isoStr)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function EventForm({ event, action, submitLabel = '저장' }: EventFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)

    const data = {
      title: fd.get('title') as string,
      event_type: fd.get('event_type') as string,
      start_at: new Date(fd.get('start_at') as string).toISOString(),
      end_at: fd.get('end_at') ? new Date(fd.get('end_at') as string).toISOString() : undefined,
      location: (fd.get('location') as string) || undefined,
      note: (fd.get('note') as string) || undefined,
    }

    startTransition(async () => {
      await action(data)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        id="title"
        name="title"
        label="제목"
        required
        defaultValue={event?.title ?? ''}
        placeholder="일정 제목을 입력하세요"
      />

      <Select
        id="event_type"
        name="event_type"
        label="유형"
        options={EVENT_TYPE_OPTIONS}
        defaultValue={event?.event_type ?? 'training'}
      />

      <Input
        id="start_at"
        name="start_at"
        label="시작 일시"
        type="datetime-local"
        required
        defaultValue={toDatetimeLocal(event?.start_at)}
      />

      <Input
        id="end_at"
        name="end_at"
        label="종료 일시 (선택)"
        type="datetime-local"
        defaultValue={toDatetimeLocal(event?.end_at)}
      />

      <Input
        id="location"
        name="location"
        label="장소 (선택)"
        defaultValue={event?.location ?? ''}
        placeholder="예: 상암 축구장"
      />

      <div className="flex flex-col gap-1">
        <label htmlFor="note" className="text-sm font-medium text-gray-700">
          메모 (선택)
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          defaultValue={event?.note ?? ''}
          placeholder="추가 메모를 입력하세요"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 resize-none"
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={isPending} className="flex-1">
          {isPending ? '저장 중...' : submitLabel}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
          disabled={isPending}
          className="flex-1"
        >
          취소
        </Button>
      </div>
    </form>
  )
}
