'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { PROPERTY_CATEGORIES } from '@/lib/constants'

export async function createPropertyAd(formData: FormData) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session?.user) {
    return { error: 'Not authenticated' }
  }

  const categoryId = formData.get('category') as string
  const category = PROPERTY_CATEGORIES.find(c => c.id === categoryId)
  
  if (!category) return { error: "Invalid category" }
  const property_title = formData.get('property_title') as string
  const description = formData.get('description') as string
  const price = parseInt(formData.get('price') as string)
  const county = formData.get('county') as string
  const sub_county = formData.get('sub_county') as string
  const images = formData.getAll('images') as File[]

  let finalImageUrls: string[] = []

  // Handle Multiple Image Uploads to Supabase Storage
  if (images && images.length > 0) {
    for (const imageFile of images) {
      if (imageFile.size === 0) continue;

      const fileExt = imageFile.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `${session.user.id}/${Date.now()}-${fileName}`

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('properties')
        .upload(filePath, imageFile)

      if (uploadError) {
        console.error('Upload error for file:', imageFile.name, uploadError)
        // Continue with other files if one fails
      } else {
        const { data: { publicUrl } } = supabase.storage
          .from('properties')
          .getPublicUrl(filePath)
        
        finalImageUrls.push(publicUrl)
      }
    }
  }

  // Fallback to placeholder if no images were successfully uploaded
  if (finalImageUrls.length === 0) {
    finalImageUrls = [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&auto=format&fit=crop&q=60'
    ]
  }

  const { error } = await supabase
    .from(category.table)
    .insert({
      user_id: session.user.id,
      property_title,
      description,
      price,
      county,
      sub_county,
      image_url: finalImageUrls, // This is an array in Postgres
      is_approved: false,
      is_deleted: false
    })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  redirect('/dashboard?message=Ad created successfully and is pending approval by admin')
}
