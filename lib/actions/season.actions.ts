'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createSeason(data: {
  name: string
  start_date?: string | null
  end_date?: string | null
  is_active?: boolean
}) {
  const supabase = await createClient()

  if (data.is_active) {
    await supabase.from('seasons').update({ is_active: false }).neq('id', '00000000-0000-0000-0000-000000000000')
  }

  const { error } = await supabase.from('seasons').insert({
    name: data.name,
    start_date: data.start_date || null,
    end_date: data.end_date || null,
    is_active: data.is_active ?? false,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/seasons')
  redirect('/seasons')
}

export async function updateSeason(
  id: string,
  data: {
    name?: string
    start_date?: string | null
    end_date?: string | null
    is_active?: boolean
  }
) {
  const supabase = await createClient()

  const { error } = await supabase.from('seasons').update(data).eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/seasons')
  redirect('/seasons')
}

export async function deleteSeason(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from('seasons').delete().eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/seasons')
  redirect('/seasons')
}

export async function setActiveSeason(id: string) {
  const supabase = await createClient()

  // 모든 시즌을 비활성화
  const { error: resetError } = await supabase
    .from('seasons')
    .update({ is_active: false })
    .neq('id', '00000000-0000-0000-0000-000000000000')

  if (resetError) throw new Error(resetError.message)

  // 선택한 시즌을 활성화
  const { error } = await supabase.from('seasons').update({ is_active: true }).eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/seasons')
  revalidatePath('/')
}
