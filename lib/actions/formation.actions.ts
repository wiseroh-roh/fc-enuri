'use server'

import { createClient } from '@/lib/supabase/server'
import type { FormationSlot } from '@/lib/types'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createFormation(data: {
  name: string
  scheme: string
  positions: FormationSlot[]
}) {
  const supabase = await createClient()

  const { error } = await supabase.from('formations').insert({
    name: data.name,
    scheme: data.scheme,
    positions: data.positions,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/formations')
  redirect('/formations')
}

export async function updateFormation(id: string, data: {
  name: string
  scheme: string
  positions: FormationSlot[]
}) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('formations')
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/formations')
  revalidatePath(`/formations/${id}`)
  redirect('/formations')
}

export async function deleteFormation(id: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('formations')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/formations')
  redirect('/formations')
}
