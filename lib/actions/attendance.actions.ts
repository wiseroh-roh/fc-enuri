'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { AttendanceStatus } from '@/lib/types'

export async function upsertAttendance(
  eventId: string,
  playerId: string,
  status: AttendanceStatus
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id

  if (!userId) throw new Error('Unauthorized')

  const { error } = await supabase
    .from('attendance')
    .upsert(
      { event_id: eventId, player_id: playerId, status },
      { onConflict: 'event_id,player_id' }
    )

  if (error) throw new Error(error.message)
  revalidatePath('/schedule')
  revalidatePath(`/schedule/${eventId}`)
}

export async function bulkUpsertAttendance(
  eventId: string,
  records: { player_id: string; status: AttendanceStatus }[]
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id

  if (!userId) throw new Error('Unauthorized')

  const rows = records.map((r) => ({
    event_id: eventId,
    player_id: r.player_id,
    status: r.status,
  }))

  const { error } = await supabase
    .from('attendance')
    .upsert(rows, { onConflict: 'event_id,player_id' })

  if (error) throw new Error(error.message)
  revalidatePath('/schedule')
  revalidatePath(`/schedule/${eventId}`)
}
