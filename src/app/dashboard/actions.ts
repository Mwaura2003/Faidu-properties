'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session?.user) {
    return { error: 'Not authenticated' }
  }

  const fullName = formData.get('full_name') as string
  const telephone = formData.get('telephone') as string
  const username = formData.get('username') as string

  const { error } = await supabase
    .from('profiles')
    .update({ 
      full_name: fullName,
      telephone,
      username
    })
    .eq('id', session.user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function softDeleteProperty(propertyId: string, category: string) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session?.user) {
    return { error: 'Not authenticated' }
  }

  // Soft Delete: update is_deleted to true instead of actually deleting the record.
  const { error } = await supabase
    .from(category)
    .update({ is_deleted: true })
    .eq('id', propertyId)
    .eq('user_id', session.user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}
