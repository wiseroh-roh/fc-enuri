'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createPlayer(formData: FormData) {
  const supabase = await createClient()

  const { error } = await supabase.from('players').insert({
    name: formData.get('name') as string,
    position: formData.get('position') as string,
    number: formData.get('number') ? Number(formData.get('number')) : null,
    status: (formData.get('status') as string) || 'active',
    photo_url: (formData.get('photo_url') as string) || null,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/players')
  redirect('/players')
}

export async function updatePlayer(id: string, formData: FormData) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('players')
    .update({
      name: formData.get('name') as string,
      position: formData.get('position') as string,
      number: formData.get('number') ? Number(formData.get('number')) : null,
      status: formData.get('status') as string,
      photo_url: (formData.get('photo_url') as string) || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/players')
  revalidatePath(`/players/${id}`)
  redirect('/players')
}

export async function deletePlayer(id: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('players')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/players')
  redirect('/players')
}

export async function uploadPlayerPhoto(formData: FormData): Promise<string> {
  const supabase = await createClient()

  const file = formData.get('file') as File
  const ext = file.name.split('.').pop()
  const path = `photos/${Date.now()}.${ext}`

  const { error } = await supabase.storage
    .from('player-photos')
    .upload(path, file, { upsert: true })

  if (error) throw new Error(error.message)

  const { data } = supabase.storage.from('player-photos').getPublicUrl(path)
  return data.publicUrl
}
