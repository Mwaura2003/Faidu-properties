'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, ArrowRight } from 'lucide-react'

export default function HeroSearch() {
  const [query, setQuery] = useState('')
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) {
      params.set('q', query.trim())
    }
    router.push(`/search?${params.toString()}`)
  }

  return (
    <form onSubmit={handleSearch} className="max-w-3xl mx-auto">
      {/* Search Input */}
      <div className="bg-white p-2 rounded-2xl shadow-hover flex items-center border border-gray-100 relative group overflow-hidden">
        <div className="flex-1 flex items-center px-4 md:px-6 z-10">
          <Search className="w-5 h-5 text-gray-400 mr-3 flex-shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search houses, land, rentals, locations..."
            className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-lg py-4 placeholder:text-gray-400"
          />
        </div>
        <button
          type="submit"
          className="z-10 bg-brand-green text-white px-8 py-4 rounded-xl font-medium hover:bg-brand-green/90 transition-all flex items-center gap-2 group-hover:shadow-lg whitespace-nowrap"
        >
          Search
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </form>
  )
}
