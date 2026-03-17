import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Smartphone } from 'lucide-react'
import HeroSearch from '@/components/HeroSearch'
import HomepageListings from '@/components/HomepageListings'
import { createClient } from '@/lib/supabase/server'

async function fetchLatest(table: string, limit = 8) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('is_approved', true)
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error(`[Homepage] Error fetching ${table}:`, error.message)
    return []
  }
  return data ?? []
}

export default async function Home() {
  // Fetch all 4 categories in parallel — each table has its own price column name
  const [houses, landSale, landLease, rentals] = await Promise.all([
    fetchLatest('houses_for_sale'),
    fetchLatest('Land for Sale'),
    fetchLatest('land_for_lease'),
    fetchLatest('rentals'),
  ])

  const listings = {
    houses_for_sale: houses,
    land_for_sale: landSale,
    land_for_lease: landLease,
    rentals: rentals,
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-bg to-brand-bg/50 z-10" />
          <div className="absolute top-0 right-0 -mr-48 -mt-48 w-96 h-96 bg-brand-gold/10 rounded-full blur-3xl animate-blob" />
          <div className="absolute bottom-0 left-0 -ml-48 -mb-48 w-96 h-96 bg-brand-green/10 rounded-full blur-3xl animate-blob animation-delay-2000" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block py-1 px-3 rounded-full bg-brand-gold/10 text-brand-gold font-medium text-sm mb-6 border border-brand-gold/20">
            Kenya&apos;s Premier Property Marketplace
          </span>
          <h1 className="text-5xl md:text-7xl font-heading font-extrabold text-brand-green tracking-tight mb-8 text-balance uppercase">
            Property Listing <br className="hidden md:block" />
            <span className="text-brand-gold">Made Easy</span>
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-xl text-brand-text-light mb-12 text-balance leading-relaxed">
            Discover thousands of houses and land properties across Kenya. Faidu makes searching for your next investment simple and fast.
          </p>

          <HeroSearch />
        </div>
      </section>

      {/* Tabbed Property Listings */}
      <HomepageListings listings={listings} />

      {/* CTA Section */}
      <section className="py-24 bg-brand-green relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#D4AF37 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
        
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl font-heading font-bold text-white mb-6">Ready to Sell Your Property?</h2>
          <p className="text-brand-bg/80 text-xl mb-10 max-w-2xl mx-auto">
            Join thousands of real estate agents and property owners finding success on Faidu. List today.
          </p>
          <Link href="/signup" className="inline-flex items-center justify-center px-8 py-4 text-brand-green bg-white rounded-xl font-bold hover:bg-brand-bg transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-1">
            Create Your Account
          </Link>
        </div>
      </section>

      {/* App Download Banner */}
      <section className="py-20 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-brand-bg rounded-3xl p-8 md:p-12 lg:p-16 relative overflow-hidden flex flex-col md:flex-row items-center justify-between border border-brand-gold/20 shadow-soft">
            
            {/* Background elements */}
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-brand-gold/10 rounded-full blur-3xl"></div>
            <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-brand-green/10 rounded-full blur-3xl"></div>

            <div className="relative z-10 md:max-w-lg mb-10 md:mb-0 text-center md:text-left">
              <div className="inline-flex items-center justify-center p-3 bg-brand-green text-white rounded-2xl mb-6 shadow-md">
                <Smartphone className="w-8 h-8" />
              </div>
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-brand-green mb-4">
                Take Faidu Wherever You Go
              </h2>
              <p className="text-brand-text-light text-lg mb-8 leading-relaxed">
                Download our mobile app to search properties on the fly, get instant notifications, and chat directly with sellers from anywhere.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
                <a href="https://play.google.com/store/apps/details?id=com.faiduke.faidu" target="_blank" rel="noopener noreferrer" className="flex items-center bg-gray-900 text-white px-6 py-3 rounded-xl hover:bg-black hover:scale-105 transition-all shadow-md group">
                  <svg className="w-8 h-8 mr-3 fill-current" viewBox="0 0 24 24">
                     <path d="M4.053 2.1c-.033.056-.053.123-.053.216v18.78c0 .094.02.161.053.217L14.717 12 4.053 2.1zM15.467 12.783L19.467 15l-3.327-3.328 3.327-3.327-4-2.217-1 1.117v4.428l1 1.11zm1.2-5.467L5.34 1.34c-.453-.254-.926-.266-1.42-.033l12.747 6.01L16.667 7.316zm0 10.934l-12.747 6.01c.494.234.967.221 1.42-.033l11.327-5.976L16.667 18.25z"/>
                  </svg>
                  <div className="text-left">
                    <div className="text-[10px] text-gray-300 uppercase leading-tight font-medium tracking-wider">Get it on</div>
                    <div className="text-lg font-bold leading-tight tracking-wide">Google Play</div>
                  </div>
                </a>
              </div>
            </div>

            {/* Visual element representing the app */}
            <div className="relative z-10 w-full max-w-sm md:w-1/2 flex justify-center perspective-[1000px]">
              <div className="w-64 h-[500px] bg-gray-900 rounded-[3rem] border-8 border-gray-800 shadow-2xl overflow-hidden relative transform rotate-y-12 rotate-z-6 hover:rotate-y-0 hover:rotate-z-0 transition-transform duration-700 ease-out flex items-center justify-center">
                 {/* Mock App Screen */}
                 <div className="absolute inset-0 bg-brand-bg opacity-20"></div>
                 <div className="text-center p-6 mt-10">
                   <div className="w-20 h-20 mx-auto mb-4 rounded-2xl overflow-hidden shadow-md border-2 border-brand-gold">
                      <Image src="/logo.png" alt="Faidu App" width={80} height={80} className="w-full h-full object-cover" />
                   </div>
                   <h3 className="text-white font-heading font-bold text-2xl mb-2">Faidu</h3>
                   <div className="w-32 h-2 bg-gray-800 rounded-full mx-auto mb-8"></div>
                   <div className="space-y-3">
                     <div className="w-full h-24 bg-gray-800 rounded-xl"></div>
                     <div className="w-full h-24 bg-gray-800 rounded-xl"></div>
                   </div>
                 </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  )
}
