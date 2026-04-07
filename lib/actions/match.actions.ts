'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createMatch(data: {
  match_date: string
  opponent: string
  our_score: number
  their_score: number
  formation_id?: string | null
  season_id?: string | null
  note?: string
  players?: { player_id: string; goals: number; assists: number }[]
}) {
  const supabase = await createClient()

  const { data: match, error } = await supabase
    .from('matches')
    .insert({
      match_date: data.match_date,
      opponent: data.opponent,
      our_score: data.our_score,
      their_score: data.their_score,
      formation_id: data.formation_id || null,
      season_id: data.season_id || null,
      note: data.note || null,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)

  if (data.players?.length) {
    const rows = data.players.map((p) => ({
      match_id: match.id,
      player_id: p.player_id,
      goals: p.goals,
      assists: p.assists,
    }))
    await supabase.from('match_players').insert(rows)
  }

  revalidatePath('/matches')
  redirect('/matches')
}

export async function updateMatch(id: string, data: {
  match_date: string
  opponent: string
  our_score: number
  their_score: number
  formation_id?: string | null
  season_id?: string | null
  note?: string
  players?: { player_id: string; goals: number; assists: number }[]
}) {
  const supabase = await createClient()

  const { players, ...matchData } = data

  const { error } = await supabase
    .from('matches')
    .update({ ...matchData, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) throw new Error(error.message)

  // 기존 match_players 삭제 후 재삽입
  await supabase.from('match_players').delete().eq('match_id', id)

  if (players?.length) {
    const rows = players.map((p) => ({
      match_id: id,
      player_id: p.player_id,
      goals: p.goals,
      assists: p.assists,
    }))
    await supabase.from('match_players').insert(rows)
  }

  revalidatePath('/matches')
  revalidatePath(`/matches/${id}`)
  redirect('/matches')
}

export async function deleteMatch(id: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('matches')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/matches')
  redirect('/matches')
}
