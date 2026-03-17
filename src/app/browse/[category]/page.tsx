import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { MapPin } from 'lucide-react'
import { PROPERTY_CATEGORIES } from '@/lib/constants'
import BrowseFilters from '@/components/BrowseFilters'

// Note: Next.js 15+ Page Component params are Promises
export default async function BrowsePage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>
  searchParams: Promise<{ q?: string; county?: string; minPrice?: string; maxPrice?: string }>
}) {
  const resolvedParams = await params
  const categoryId = resolvedParams.category
  
  const category = PROPERTY_CATEGORIES.find(c => c.id === categoryId)
  if (!category) return <div>Category not found</div>

  const resolvedSearchParams = await searchParams
  const q = resolvedSearchParams.q
  const county = resolvedSearchParams.county
  const minPrice = resolvedSearchParams.minPrice ? parseInt(resolvedSearchParams.minPrice) : null
  const maxPrice = resolvedSearchParams.maxPrice ? parseInt(resolvedSearchParams.maxPrice) : null

  const pc = category.priceColumn // 'price' for most, 'rent' for rentals

  const supabase = await createClient()

  // Build the query using * to avoid TypeScript issues with dynamic column names
  let query = supabase
    .from(category.table)
    .select('*')
    .eq('is_approved', true)
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })

  // Full-text multi-field search: apply an OR across relevant text fields
  // We use the Supabase or() with properly escaped values
  if (q) {
    // Escape any double quotes and wrap wildcard parameters in double quotes 
    // to prevent PostgREST syntax errors when the search query contains spaces
    const safeQ = q.replace(/"/g, '""').replace(/'/g, "''")
    query = query.or(
      `property_title.ilike."%${safeQ}%",county.ilike."%${safeQ}%",sub_county.ilike."%${safeQ}%",description.ilike."%${safeQ}%"`
    )
  }
  if (county) {
    query = query.eq('county', county)
  }
  if (minPrice) {
    query = query.gte(pc, minPrice)
  }
  if (maxPrice) {
    query = query.lte(pc, maxPrice)
  }

  const { data: properties, error } = await query

  if (error) {
    console.error(`[Browse] Supabase error for table ${category.table}:`, JSON.stringify(error))
  }

  return (
    <div className="bg-brand-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-baseline justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-brand-green">
              {category.label}
            </h1>
            {q && (
              <p className="text-brand-text-light mt-1">
                Results for <span className="font-semibold text-brand-green">&ldquo;{q}&rdquo;</span>
              </p>
            )}
          </div>
          <p className="text-brand-text-light">
            Showing {properties?.length || 0} available properties
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-1/4">
            <BrowseFilters
              categoryId={categoryId}
              defaultQ={q}
              defaultCounty={county}
              defaultMinPrice={minPrice?.toString()}
              defaultMaxPrice={maxPrice?.toString()}
            />
          </div>

          {/* Properties Grid */}
          <div className="lg:w-3/4">
            {error ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-red-100 text-red-500">
                Failed to load properties. Ensure database tables exist (`{category.table}`).
              </div>
            ) : properties?.length === 0 ? (
              <div className="p-16 text-center bg-white rounded-2xl border border-gray-100">
                <p className="text-xl text-brand-text-light">No properties found matching your criteria.</p>
                <Link href={`/browse/${categoryId}`} className="mt-4 inline-block text-brand-green font-medium hover:underline">
                  Clear filters
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                 {properties?.map((property: any) => (
                  <Link 
                    key={property.id} 
                    href={`/property/${categoryId}/${property.id}`}
                    className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-hover hover:border-brand-gold/30 transition-all duration-300"
                  >
                    <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
                      {property.image_url && property.image_url.length > 0 ? (
                        <img 
                          src={property.image_url[0]} 
                          alt={property.property_title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          No Image
                        </div>
                      )}
                      
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold text-brand-green shadow-sm">
                        KES {property[pc]?.toLocaleString()}
                      </div>
                    </div>
                    
                    <div className="p-5">
                      <h3 className="font-heading font-bold text-lg text-brand-text group-hover:text-brand-green transition-colors line-clamp-1 mb-2">
                        {property.property_title}
                      </h3>
                      <div className="flex items-center text-sm text-brand-text-light mb-4">
                        <MapPin className="w-4 h-4 mr-1 text-brand-gold" />
                        {property.county}
                      </div>
                      
                      <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                        <span className="text-sm font-medium text-brand-green group-hover:text-brand-gold transition-colors">
                          View Details &rarr;
                        </span>
                        <span className="text-xs text-gray-400">
                          {new Date(property.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
