'use client'

import { useTransition } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import type { Season } from '@/lib/types'

interface SeasonFormProps {
  season?: Season
  action: (data: {
    name: string
    start_date?: string | null
    end_date?: string | null
    is_active?: boolean
  }) => Promise<void>
  submitLabel?: string
}

export function SeasonForm({ season, action, submitLabel = '저장' }: SeasonFormProps) {
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(() =>
      action({
        name: fd.get('name') as string,
        start_date: (fd.get('start_date') as string) || null,
        end_date: (fd.get('end_date') as string) || null,
        is_active: fd.get('is_active') === 'on',
      })
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
      <Input
        id="name"
        name="name"
        label="시즌명"
        required
        defaultValue={season?.name}
        placeholder="2025 시즌 1"
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          id="start_date"
          name="start_date"
          label="시작일 (선택)"
          type="date"
          defaultValue={season?.start_date ?? ''}
        />
        <Input
          id="end_date"
          name="end_date"
          label="종료일 (선택)"
          type="date"
          defaultValue={season?.end_date ?? ''}
        />
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="is_active"
          name="is_active"
          defaultChecked={season?.is_active ?? false}
          className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
        />
        <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
          활성 시즌으로 설정
        </label>
      </div>

      <Button type="submit" disabled={isPending} className="w-full" size="lg">
        {isPending ? '저장 중...' : submitLabel}
      </Button>
    </form>
  )
}
