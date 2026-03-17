'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// Helper to check admin role
async function ensureAdmin() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session?.user) {
    throw new Error('Not authenticated')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single()

  if (!profile || (profile.role !== 'admin' && profile.role !== 'moderator')) {
    throw new Error('Unauthorized')
  }

  return { session, supabase }
}

export async function approveProperty(propertyId: string, category: string) {
  try {
    const { session, supabase } = await ensureAdmin()

    const { error } = await supabase
      .from(category)
      .update({ 
        is_approved: true,
        approved_by: session.user.id
      })
      .eq('id', propertyId)

    if (error) throw error

    revalidatePath('/admin')
    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}

export async function rejectProperty(propertyId: string, category: string) {
  try {
    const { supabase } = await ensureAdmin()

    // Soft delete to reject it so it stops showing in the queue
    const { error } = await supabase
      .from(category)
      .update({ 
        is_deleted: true 
      })
      .eq('id', propertyId)

    if (error) throw error

    revalidatePath('/admin')
    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}

export async function toggleUserVerification(userId: string, currentStatus: boolean) {
  try {
    const { supabase } = await ensureAdmin()

    const { error } = await supabase
      .from('profiles')
      .update({ 
        is_verified: !currentStatus 
      })
      .eq('id', userId)

    if (error) throw error

    revalidatePath('/admin')
    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}
