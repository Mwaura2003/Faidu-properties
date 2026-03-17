'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Filter } from 'lucide-react'
import { KENYAN_COUNTIES } from '@/lib/constants'

export default function BrowseFilters({
  categoryId,
  defaultQ,
  defaultCounty,
  defaultMinPrice,
  defaultMaxPrice,
}: {
  categoryId: string
  defaultQ?: string
  defaultCounty?: string
  defaultMinPrice?: string
  defaultMaxPrice?: string
}) {
  const [q, setQ] = useState(defaultQ || '')
  const [county, setCounty] = useState(defaultCounty || '')
  const [minPrice, setMinPrice] = useState(defaultMinPrice || '')
  const [maxPrice, setMaxPrice] = useState(defaultMaxPrice || '')
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Build params but ONLY include non-empty values to avoid conflicting filters
    const params = new URLSearchParams()
    if (q.trim()) params.set('q', q.trim())
    if (county) params.set('county', county)
    if (minPrice) params.set('minPrice', minPrice)
    if (maxPrice) params.set('maxPrice', maxPrice)

    startTransition(() => {
      router.push(`/browse/${categoryId}?${params.toString()}`)
    })
  }

  const handleClear = () => {
    setQ(''); setCounty(''); setMinPrice(''); setMaxPrice('')
    router.push(`/browse/${categoryId}`)
  }

  return (
    <div className="glass-card p-6 rounded-2xl shadow-soft sticky top-24">
      <h2 className="text-lg font-heading font-bold text-brand-green mb-4 flex items-center">
        <Filter className="w-5 h-5 mr-2" /> Filters
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-brand-text mb-2">Search</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Title, county, area..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-brand-text mb-2">County</label>
          <select
            value={county}
            onChange={e => setCounty(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold bg-white"
          >
            <option value="">All Counties</option>
            {KENYAN_COUNTIES.map(c => (
              <option key={c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-brand-text mb-2">Price Range (KES)</label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              value={minPrice}
              onChange={e => setMinPrice(e.target.value)}
              placeholder="Min"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold"
            />
            <input
              type="number"
              value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
              placeholder="Max"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full py-3 bg-brand-gold text-white rounded-lg font-medium hover:bg-brand-gold/90 transition-colors shadow-soft disabled:opacity-60"
        >
          {isPending ? 'Searching...' : 'Apply Filters'}
        </button>

        {(q || county || minPrice || maxPrice) && (
          <button
            type="button"
            onClick={handleClear}
            className="w-full py-2 text-sm text-gray-500 hover:text-brand-green transition-colors"
          >
            Clear all filters
          </button>
        )}
      </form>
    </div>
  )
}
