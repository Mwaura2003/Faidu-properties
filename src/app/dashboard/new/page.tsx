'use client'

import { useState, ChangeEvent } from 'react'
import { PROPERTY_CATEGORIES } from '@/lib/constants'
import { COUNTIES, KENYAN_GEOGRAPHY } from '@/lib/geo-data'
import { createPropertyAd } from './actions'
import { ArrowLeft, Upload, X, Image as ImageIcon, CheckCircle2, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

export default function NewAdPage() {
  const [selectedCounty, setSelectedCounty] = useState('')
  const [images, setImages] = useState<{ file: File; preview: string }[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const handleCountyChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setSelectedCounty(e.target.value)
  }

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    // Limit to 12 images total
    const remainingSlots = 12 - images.length
    const filesToAdd = files.slice(0, remainingSlots)

    if (files.length > remainingSlots) {
      setMessage({ type: 'error', text: `You can only upload up to 12 images. Added the first ${remainingSlots} selected files.` })
    }

    const newImages = filesToAdd.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }))

    setImages(prev => [...prev, ...newImages])
    
    // Reset file input so same file can be selected again
    e.target.value = ''
  }

  const removeImage = (index: number) => {
    setImages(prev => {
      const updated = [...prev]
      URL.revokeObjectURL(updated[index].preview)
      updated.splice(index, 1)
      return updated
    })
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage(null)

    const formData = new FormData(e.currentTarget)
    
    // Remove the single image field and append multiple images
    formData.delete('image')
    images.forEach(img => {
      formData.append('images', img.file)
    })

    const result = await createPropertyAd(formData)

    if (result?.error) {
      setMessage({ type: 'error', text: result.error })
      setIsSubmitting(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    // Success redirect is handled by the server action
  }

  const subCounties = selectedCounty ? KENYAN_GEOGRAPHY[selectedCounty] : []

  return (
    <div className="bg-brand-bg min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center">
            <Link href="/dashboard" className="mr-4 text-brand-green hover:text-brand-gold transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <div>
              <h1 className="text-3xl font-heading font-bold text-brand-green">Create New Ad</h1>
              <p className="text-brand-text-light mt-1">Fill out the details below to list your property.</p>
            </div>
          </div>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${
            message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'
          }`}>
            {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <p className="text-sm font-medium">{message.text}</p>
          </div>
        )}

        <div className="glass-card p-8 rounded-2xl shadow-soft">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-brand-text mb-2">Category</label>
                <select name="category" required className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold bg-white">
                  {PROPERTY_CATEGORIES.map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-brand-text mb-2">Price (KES)</label>
                <input type="number" name="price" required className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold bg-white" placeholder="e.g. 5000000" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-brand-text mb-2">Property Title</label>
              <input type="text" name="property_title" required className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold bg-white" placeholder="Beautiful 4-Bedroom Villa in Kilimani" />
            </div>

            <div>
              <label className="block text-sm font-medium text-brand-text mb-2">Description</label>
              <textarea name="description" rows={5} required className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold bg-white" placeholder="Describe the property's features, size, nearby amenities..."></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-brand-text mb-2">County</label>
                <select 
                  name="county" 
                  required 
                  value={selectedCounty}
                  onChange={handleCountyChange}
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold bg-white"
                >
                  <option value="">Select County...</option>
                  {COUNTIES.map(name => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-brand-text mb-2">Sub-County / Area</label>
                <select 
                  name="sub_county" 
                  required 
                  disabled={!selectedCounty}
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold bg-white disabled:bg-gray-50 disabled:cursor-not-allowed"
                >
                  <option value="">Select Sub-County...</option>
                  {subCounties.map(sc => (
                    <option key={sc} value={sc}>{sc}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-brand-text">Property Images ({images.length}/12)</label>
                {images.length > 0 && (
                   <span className="text-xs text-brand-text-light italic">First image will be the cover photo</span>
                )}
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-4">
                {images.map((img, index) => (
                  <div key={index} className="relative aspect-square rounded-xl overflow-hidden group shadow-sm border border-gray-200">
                    <Image 
                      src={img.preview} 
                      alt={`Preview ${index}`} 
                      fill 
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button 
                        type="button"
                        onClick={() => removeImage(index)}
                        className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {index === 0 && (
                      <div className="absolute top-2 left-2 px-2 py-0.5 bg-brand-gold text-white text-[10px] font-bold rounded-md shadow-sm">
                        COVER
                      </div>
                    )}
                  </div>
                ))}
                
                {images.length < 12 && (
                  <label 
                    htmlFor="image-upload" 
                    className="flex flex-col items-center justify-center aspect-square border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50 hover:border-brand-gold transition-all"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <Upload className="w-5 h-5 text-gray-400 mb-1" />
                      <span className="text-[10px] text-gray-500 font-bold">ADD PHOTO</span>
                    </div>
                    <input 
                      id="image-upload" 
                      type="file" 
                      accept="image/*" 
                      multiple 
                      className="hidden" 
                      onChange={handleImageChange}
                    />
                  </label>
                )}
              </div>

              {images.length === 0 && (
                <div className="text-center p-8 bg-gray-50 rounded-xl border border-gray-200">
                  <ImageIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">Pick up to 12 sharp, bright photos of the property.</p>
                </div>
              )}
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full py-4 bg-brand-green text-white rounded-xl font-bold hover:bg-brand-green/90 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-1 disabled:opacity-70 disabled:transform-none disabled:shadow-none flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Processing...
                </>
              ) : (
                'Submit Ad for Review'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
