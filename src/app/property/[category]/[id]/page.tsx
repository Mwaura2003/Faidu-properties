import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { MapPin, Calendar, User, Phone, MessageSquare, ArrowLeft, Share2, Heart, ShieldCheck } from 'lucide-react'
import { PROPERTY_CATEGORIES } from '@/lib/constants'
import PropertyGallery from '@/components/PropertyGallery'

export default async function PropertyDetailsPage({
  params,
}: {
  params: Promise<{ category: string; id: string }>
}) {
  const { category: categoryId, id } = await params
  const category = PROPERTY_CATEGORIES.find((c) => c.id === categoryId)

  if (!category) {
    notFound()
  }

  const supabase = await createClient()

  // Fetch property details
  const { data: propertyData, error: propertyError } = await supabase
    .from(category.table)
    .select('*')
    .eq('id', id)
    .single()

  if (propertyError || !propertyData) {
    console.error('Error fetching property:', propertyError)
    notFound()
  }

  // Fetch seller profile separately
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, telephone, is_verified, created_at')
    .eq('id', propertyData.user_id)
    .single()

  // Combine property data and profile for the view
  const property = {
    ...propertyData,
    profiles: profile
  }

  // Handle case where images might be missing or not an array
  const images = Array.isArray(property.image_url) ? property.image_url : []
  const priceColumn = category.priceColumn
  const price = property[priceColumn]

  return (
    <div className="bg-brand-bg min-h-screen">
      {/* Top Navigation / Breadcrumbs */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link 
              href={`/browse/${categoryId}`}
              className="flex items-center gap-2 text-brand-text-light hover:text-brand-green transition-colors font-medium text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to {category.label}
            </Link>
            
            <div className="flex items-center gap-4">
              <button className="p-2 text-gray-400 hover:text-brand-green transition-colors" title="Share">
                <Share2 className="w-5 h-5" />
              </button>
              <button className="p-2 text-gray-400 hover:text-red-500 transition-colors" title="Save">
                <Heart className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content (Left Column) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Gallery Section */}
            <PropertyGallery images={images} title={property.property_title} />

            {/* Title and Key Info */}
            <div className="glass-card p-6 rounded-2xl shadow-soft bg-white">
              <h1 className="text-3xl font-heading font-bold text-brand-green mb-4">
                {property.property_title}
              </h1>
              
              <div className="flex flex-wrap items-center gap-6 text-brand-text-light text-sm mb-6">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-brand-gold" />
                  <span>{property.sub_county}, {property.county}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-brand-gold" />
                  <span>Listed on {new Date(property.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-brand-gold" />
                  <span>Verified Listing</span>
                </div>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-brand-green">
                  KES {price?.toLocaleString()}
                </span>
                {categoryId === 'rentals' && <span className="text-brand-text-light">/ month</span>}
                {categoryId === 'land_for_lease' && <span className="text-brand-text-light">/ year</span>}
              </div>
            </div>

            {/* Description */}
            <div className="glass-card p-8 rounded-2xl shadow-soft bg-white">
              <h2 className="text-xl font-heading font-bold text-brand-green mb-4">Description</h2>
              <div className="prose prose-brand max-w-none text-brand-text leading-relaxed whitespace-pre-wrap">
                {property.description}
              </div>
            </div>
            
          </div>

          {/* Sidebar (Right Column) */}
          <div className="space-y-6">
            
            {/* Seller Contact Card */}
            <div className="glass-card p-6 rounded-2xl shadow-soft bg-white sticky top-8">
              <h3 className="text-lg font-heading font-bold text-brand-green mb-6">Seller Information</h3>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 bg-brand-gold/10 rounded-full flex items-center justify-center text-brand-gold">
                  <User className="w-8 h-8" />
                </div>
                <div>
                  <div className="font-bold text-brand-text">
                    {property.profiles?.full_name || 'Anonymous Seller'}
                  </div>
                  {property.profiles?.is_verified && (
                    <div className="flex items-center text-xs text-blue-600 font-bold mt-0.5">
                      <ShieldCheck className="w-3 h-3 mr-1" />
                      VERIFIED AGENT
                    </div>
                  )}
                  <div className="text-xs text-brand-text-light mt-1">
                    Member since {new Date(property.profiles?.created_at).getFullYear()}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <a 
                  href={`tel:${property.profiles?.telephone}`}
                  className="w-full py-4 bg-brand-green text-white rounded-xl font-bold hover:bg-brand-green/90 transition-all flex items-center justify-center gap-3 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Phone className="w-5 h-5" />
                  Show Phone Number
                </a>
                
                <Link 
                  href={`/messages?user=${property.user_id}&property=${property.id}`}
                  className="w-full py-4 bg-white text-brand-green border-2 border-brand-green/20 rounded-xl font-bold hover:bg-brand-green/5 transition-all flex items-center justify-center gap-3"
                >
                  <MessageSquare className="w-5 h-5" />
                  Send Message
                </Link>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-100">
                <div className="flex items-center gap-3 text-sm text-brand-text-light mb-4 text-center justify-center">
                   <ShieldCheck className="w-10 h-10 text-brand-gold/20" />
                   <div className="text-left">
                     <div className="font-bold text-brand-text">Safe Buying Tips</div>
                     <p className="text-[11px]">Always meet in public and inspect the property before paying any amount.</p>
                   </div>
                </div>
              </div>
            </div>

            {/* Related/Sidebar Content could go here */}
          </div>
        </div>
      </div>
    </div>
  )
}
