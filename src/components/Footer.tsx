import Link from 'next/link'
import { Smartphone } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gray-900 border-t border-brand-green/20 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="md:col-span-2">
            <Link href="/" className="inline-block mb-6">
              <span className="text-3xl font-heading font-black text-white tracking-tight">Faidu<span className="text-brand-gold">.</span></span>
            </Link>
            <p className="text-gray-400 mb-6 max-w-sm leading-relaxed text-sm">
              Property listing made easy. Kenya&apos;s premier platform for premium houses, land, and rental properties.
            </p>
            <a href="https://play.google.com/store/apps/details?id=com.faiduke.faidu" target="_blank" rel="noopener noreferrer" className="inline-flex items-center px-4 py-2 border border-gray-700 hover:border-brand-gold rounded-lg transition-colors group">
              <Smartphone className="w-5 h-5 mr-3 text-brand-gold group-hover:scale-110 transition-transform" />
              <div className="text-left">
                <div className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">Get it on</div>
                <div className="text-sm font-bold text-white">Google Play</div>
              </div>
            </a>
          </div>
          
          <div>
            <h3 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Properties</h3>
            <ul className="space-y-4">
              <li><Link href="/browse/houses_for_sale" className="text-gray-400 hover:text-brand-gold transition-colors text-sm">Houses for Sale</Link></li>
              <li><Link href="/browse/land_for_sale" className="text-gray-400 hover:text-brand-gold transition-colors text-sm">Land for Sale</Link></li>
              <li><Link href="/browse/land_for_lease" className="text-gray-400 hover:text-brand-gold transition-colors text-sm">Land for Lease</Link></li>
              <li><Link href="/browse/rentals" className="text-gray-400 hover:text-brand-gold transition-colors text-sm">Rentals</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Support</h3>
            <ul className="space-y-4">
              <li><Link href="/support" className="text-gray-400 hover:text-brand-gold transition-colors text-sm">Help Center</Link></li>
              <li><Link href="#" className="text-gray-400 hover:text-brand-gold transition-colors text-sm">Terms of Service</Link></li>
              <li><a href="https://docs.google.com/document/d/1Cm0Aw9ZDl8U3QXa0xWbvKw4P1Zkxq86s4UDM9TRcvi8/edit?usp=sharing" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-brand-gold transition-colors text-sm">Privacy Policy</a></li>
              <li><Link href="/admin" className="text-gray-400 hover:text-brand-green transition-colors text-sm flex items-center gap-2">Admin Dashboard</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row items-center justify-between">
          <p className="text-gray-500 text-sm">© {new Date().getFullYear()} Faidu Real Estate Marketplace. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
