import type { MatchResult } from '@/lib/types'
import { cn } from '@/lib/utils/cn'

interface RecentFormProps {
  form: MatchResult[]
}

const FORM_STYLES: Record<MatchResult, string> = {
  win: 'bg-green-500 text-white',
  draw: 'bg-yellow-400 text-white',
  loss: 'bg-red-500 text-white',
}

const FORM_LABEL: Record<MatchResult, string> = {
  win: 'W',
  draw: 'D',
  loss: 'L',
}

export function RecentForm({ form }: RecentFormProps) {
  return (
    <div className="flex items-center gap-1.5">
      {form.length === 0 && <span className="text-sm text-gray-400">경기 없음</span>}
      {form.map((r, i) => (
        <span
          key={i}
          className={cn(
            'flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold',
            FORM_STYLES[r]
          )}
        >
          {FORM_LABEL[r]}
        </span>
      ))}
    </div>
  )
}
