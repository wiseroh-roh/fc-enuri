'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/Button'
import type { MatchReview, Player } from '@/lib/types'

interface MatchReviewFormProps {
  matchId: string
  players: Player[]
  review?: MatchReview | null
  action: (
    matchId: string,
    data: {
      tactical_note?: string | null
      what_worked?: string | null
      what_to_improve?: string | null
      mvp_player_id?: string | null
      rating?: number | null
    }
  ) => Promise<void>
  onCancel?: () => void
}

export function MatchReviewForm({
  matchId,
  players,
  review,
  action,
  onCancel,
}: MatchReviewFormProps) {
  const [isPending, startTransition] = useTransition()
  const [rating, setRating] = useState<number>(review?.rating ?? 0)
  const [hoverRating, setHoverRating] = useState<number>(0)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(() =>
      action(matchId, {
        rating: rating || null,
        what_worked: (fd.get('what_worked') as string) || null,
        what_to_improve: (fd.get('what_to_improve') as string) || null,
        tactical_note: (fd.get('tactical_note') as string) || null,
        mvp_player_id: (fd.get('mvp_player_id') as string) || null,
      })
    )
  }

  const displayRating = hoverRating || rating

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* 별점 */}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-gray-700">경기 평점</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star === rating ? 0 : star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="text-2xl leading-none focus:outline-none transition-colors"
              aria-label={`${star}점`}
            >
              <span className={displayRating >= star ? 'text-yellow-400' : 'text-gray-300'}>
                ★
              </span>
            </button>
          ))}
          {rating > 0 && (
            <span className="ml-2 text-sm text-gray-500 self-center">{rating}점</span>
          )}
        </div>
      </div>

      {/* 잘된 점 */}
      <div className="flex flex-col gap-1">
        <label htmlFor="what_worked" className="text-sm font-medium text-gray-700">
          잘된 점
        </label>
        <textarea
          id="what_worked"
          name="what_worked"
          rows={3}
          defaultValue={review?.what_worked ?? ''}
          placeholder="이번 경기에서 잘됐던 점을 기록하세요..."
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
        />
      </div>

      {/* 개선할 점 */}
      <div className="flex flex-col gap-1">
        <label htmlFor="what_to_improve" className="text-sm font-medium text-gray-700">
          개선할 점
        </label>
        <textarea
          id="what_to_improve"
          name="what_to_improve"
          rows={3}
          defaultValue={review?.what_to_improve ?? ''}
          placeholder="다음 경기를 위해 개선해야 할 점을 기록하세요..."
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
        />
      </div>

      {/* 전술 메모 */}
      <div className="flex flex-col gap-1">
        <label htmlFor="tactical_note" className="text-sm font-medium text-gray-700">
          전술 메모
        </label>
        <textarea
          id="tactical_note"
          name="tactical_note"
          rows={3}
          defaultValue={review?.tactical_note ?? ''}
          placeholder="전술적인 메모를 기록하세요..."
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
        />
      </div>

      {/* MOM 선택 */}
      <div className="flex flex-col gap-1">
        <label htmlFor="mvp_player_id" className="text-sm font-medium text-gray-700">
          MOM (Man of the Match)
        </label>
        <select
          id="mvp_player_id"
          name="mvp_player_id"
          defaultValue={review?.mvp_player_id ?? ''}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
        >
          <option value="">-- 선택 안함 --</option>
          {players.map((p) => (
            <option key={p.id} value={p.id}>
              {p.number != null ? `#${p.number} ` : ''}{p.name} ({p.position})
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={isPending} className="flex-1" size="lg">
          {isPending ? '저장 중...' : '회고 저장'}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} size="lg">
            취소
          </Button>
        )}
      </div>
    </form>
  )
}
