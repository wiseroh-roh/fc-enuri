'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function upsertReview(
  matchId: string,
  data: {
    tactical_note?: string | null
    what_worked?: string | null
    what_to_improve?: string | null
    mvp_player_id?: string | null
    rating?: number | null
  }
) {
  const supabase = await createClient()

  // 기존 리뷰 확인
  const { data: existing } = await supabase
    .from('match_reviews')
    .select('id')
    .eq('match_id', matchId)
    .single()

  if (existing) {
    const { error } = await supabase
      .from('match_reviews')
      .update({
        tactical_note: data.tactical_note ?? null,
        what_worked: data.what_worked ?? null,
        what_to_improve: data.what_to_improve ?? null,
        mvp_player_id: data.mvp_player_id || null,
        rating: data.rating ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existing.id)

    if (error) throw new Error(error.message)
  } else {
    const { error } = await supabase.from('match_reviews').insert({
      match_id: matchId,
      tactical_note: data.tactical_note ?? null,
      what_worked: data.what_worked ?? null,
      what_to_improve: data.what_to_improve ?? null,
      mvp_player_id: data.mvp_player_id || null,
      rating: data.rating ?? null,
    })

    if (error) throw new Error(error.message)
  }

  revalidatePath(`/matches/${matchId}`)
}
