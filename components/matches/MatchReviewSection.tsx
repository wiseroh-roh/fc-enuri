'use client'

import { useState } from 'react'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { MatchReviewForm } from './MatchReviewForm'
import type { MatchReview, Player } from '@/lib/types'

interface MatchReviewSectionProps {
  matchId: string
  review: MatchReview | null
  players: Player[]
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
}

const STAR_LABELS: Record<number, string> = {
  1: '매우 나쁨',
  2: '나쁨',
  3: '보통',
  4: '좋음',
  5: '매우 좋음',
}

export function MatchReviewSection({
  matchId,
  review,
  players,
  action,
}: MatchReviewSectionProps) {
  const [isEditing, setIsEditing] = useState(false)

  const handleActionWithClose = async (
    matchId: string,
    data: Parameters<typeof action>[1]
  ) => {
    await action(matchId, data)
    setIsEditing(false)
  }

  const mvpPlayer = review?.mvp_player_id
    ? players.find((p) => p.id === review.mvp_player_id)
    : null

  return (
    <Card className="lg:col-span-2">
      <CardBody>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-900">경기 회고</h3>
          {review && !isEditing && (
            <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)}>
              편집
            </Button>
          )}
        </div>

        {isEditing ? (
          <MatchReviewForm
            matchId={matchId}
            players={players}
            review={review}
            action={handleActionWithClose}
            onCancel={review ? () => setIsEditing(false) : undefined}
          />
        ) : review ? (
          <div className="space-y-4">
            {/* 별점 */}
            {review.rating != null && (
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`text-xl ${review.rating! >= star ? 'text-yellow-400' : 'text-gray-200'}`}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <span className="text-sm text-gray-500">
                  {review.rating}점 · {STAR_LABELS[review.rating]}
                </span>
              </div>
            )}

            {/* MOM */}
            {mvpPlayer && (
              <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                <span className="text-lg">🏆</span>
                <div>
                  <p className="text-xs text-yellow-700 font-medium">MOM</p>
                  <p className="text-sm font-semibold text-gray-800">
                    {mvpPlayer.number != null ? `#${mvpPlayer.number} ` : ''}
                    {mvpPlayer.name}
                    <span className="ml-1 text-xs text-gray-400 font-normal">
                      {mvpPlayer.position}
                    </span>
                  </p>
                </div>
              </div>
            )}

            {/* 잘된 점 */}
            {review.what_worked && (
              <div>
                <p className="text-xs font-semibold text-green-700 mb-1">잘된 점</p>
                <p className="text-sm text-gray-700 whitespace-pre-line">{review.what_worked}</p>
              </div>
            )}

            {/* 개선할 점 */}
            {review.what_to_improve && (
              <div>
                <p className="text-xs font-semibold text-red-600 mb-1">개선할 점</p>
                <p className="text-sm text-gray-700 whitespace-pre-line">{review.what_to_improve}</p>
              </div>
            )}

            {/* 전술 메모 */}
            {review.tactical_note && (
              <div>
                <p className="text-xs font-semibold text-blue-600 mb-1">전술 메모</p>
                <p className="text-sm text-gray-700 whitespace-pre-line">{review.tactical_note}</p>
              </div>
            )}
          </div>
        ) : null}

        {!review && !isEditing && (
          <div className="text-center py-6">
            <p className="text-sm text-gray-400 mb-3">아직 경기 회고가 없습니다.</p>
            <Button variant="primary" size="sm" onClick={() => setIsEditing(true)}>
              회고 작성하기
            </Button>
          </div>
        )}
      </CardBody>
    </Card>
  )
}
