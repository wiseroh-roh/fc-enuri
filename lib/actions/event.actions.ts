'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createEvent(data: {
  title: string
  event_type: string
  start_at: string
  end_at?: string
  location?: string
  note?: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { error } = await supabase.from('events').insert({
    user_id: user?.id ?? null,
    title: data.title,
    event_type: data.event_type,
    start_at: data.start_at,
    end_at: data.end_at || null,
    location: data.location || null,
    note: data.note || null,
  })

  if (error) throw new Error(error.message)

  revalidatePath('/schedule')
  redirect('/schedule')
}

export async function updateEvent(
  id: string,
  data: {
    title: string
    event_type: string
    start_at: string
    end_at?: string
    location?: string
    note?: string
  }
) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('events')
    .update({
      title: data.title,
      event_type: data.event_type,
      start_at: data.start_at,
      end_at: data.end_at || null,
      location: data.location || null,
      note: data.note || null,
    })
    .eq('id', id)

  if (error) throw new Error(error.message)

  revalidatePath('/schedule')
  redirect('/schedule')
}

export async function deleteEvent(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from('events').delete().eq('id', id)

  if (error) throw new Error(error.message)

  revalidatePath('/schedule')
  redirect('/schedule')
}
