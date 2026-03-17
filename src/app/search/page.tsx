import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { MapPin, Search as SearchIcon } from 'lucide-react'
import { PROPERTY_CATEGORIES } from '@/lib/constants'

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; county?: string }>
}) {
  const resolvedSearchParams = await searchParams
  const q = resolvedSearchParams.q
  const county = resolvedSearchParams.county

  const supabase = await createClient()

  // Helper to fetch from a single table with search filters
  const fetchFromTable = async (category: typeof PROPERTY_CATEGORIES[0]) => {
    let query = supabase
      .from(category.table)
      .select('*')
      .eq('is_approved', true)
      .eq('is_deleted', false)

    if (q) {
      const safeQ = q.replace(/"/g, '""').replace(/'/g, "''")
      query = query.or(
        `property_title.ilike."%${safeQ}%",county.ilike."%${safeQ}%",sub_county.ilike."%${safeQ}%",description.ilike."%${safeQ}%"`
      )
    }
    
    if (county) {
      query = query.eq('county', county)
    }

    const { data, error } = await query.order('created_at', { ascending: false }).limit(20)
    
    if (error) {
      console.error(`Error searching ${category.table}:`, error.message)
      return []
    }

    // Attach category info for display in unified list
    return (data || []).map((item: any) => ({
      ...item,
      _categoryId: category.id,
      _categoryLabel: category.label,
      _priceColumn: category.priceColumn
    }))
  }

  // Fetch results from all categories in parallel
  const allResults = await Promise.all(PROPERTY_CATEGORIES.map(fetchFromTable))
  
  // Flatten and sort by date
  const combinedResults = allResults
    .flat()
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  return (
    <div className="bg-brand-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16">
        <div className="flex flex-col md:flex-row items-baseline justify-between mb-12 gap-4 border-b border-gray-200 pb-8">
          <div>
            <h1 className="text-3xl md:text-5xl font-heading font-bold text-brand-green flex items-center gap-3">
              <SearchIcon className="w-8 h-8 text-brand-gold" />
              Search Results
            </h1>
            {q && (
              <p className="text-brand-text-light mt-3 text-lg">
                Searching for <span className="font-semibold text-brand-green">&ldquo;{q}&rdquo;</span>
                {county && <span> in <span className="text-brand-gold font-semibold">{county}</span></span>}
              </p>
            )}
          </div>
          <div className="flex flex-col items-end">
            <p className="text-2xl font-bold text-brand-green">{combinedResults.length}</p>
            <p className="text-brand-text-light text-sm">properties found</p>
          </div>
        </div>

        {combinedResults.length === 0 ? (
          <div className="py-24 text-center bg-white rounded-3xl border border-gray-100 shadow-soft">
            <div className="w-20 h-20 bg-brand-bg rounded-full flex items-center justify-center mx-auto mb-6 text-brand-gold">
              <SearchIcon className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-heading font-bold text-brand-green mb-3">No results found</h3>
            <p className="text-brand-text-light max-w-md mx-auto mb-10">
              We couldn&apos;t find anything matching your search. Try different keywords or browse all categories.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
               {PROPERTY_CATEGORIES.map(cat => (
                 <Link 
                   key={cat.id} 
                   href={`/browse/${cat.id}`}
                   className="px-6 py-2.5 rounded-full border border-brand-gold/30 text-brand-green font-medium hover:bg-brand-gold/10 transition-colors"
                 >
                   {cat.label}
                 </Link>
               ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {combinedResults.map((property: any) => {
              const price = property[property._priceColumn]
              return (
                <Link 
                  key={`${property._categoryId}-${property.id}`} 
                  href={`/property/${property._categoryId}/${property.id}`}
                  className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-hover hover:border-brand-gold/30 transition-all duration-300 flex flex-col h-full"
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
                    
                    <div className="absolute top-4 left-4 bg-brand-green text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md shadow-sm">
                      {property._categoryLabel}
                    </div>

                    <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-extrabold text-brand-green shadow-md">
                      KES {price?.toLocaleString()}
                    </div>
                  </div>
                  
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-heading font-bold text-lg text-brand-text group-hover:text-brand-green transition-colors line-clamp-2 mb-3 flex-1">
                      {property.property_title}
                    </h3>
                    
                    <div className="flex items-center text-sm text-brand-text-light mb-6">
                      <MapPin className="w-4 h-4 mr-2 text-brand-gold flex-shrink-0" />
                      <span className="line-clamp-1">{property.sub_county}, {property.county}</span>
                    </div>
                    
                    <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                      <span className="text-sm font-bold text-brand-green group-hover:text-brand-gold transition-colors flex items-center gap-1">
                        View Details <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {new Date(property.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
