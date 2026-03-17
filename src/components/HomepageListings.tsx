'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MapPin, ArrowRight, Home as HomeIcon, Map as MapIcon, Key, Landmark } from 'lucide-react'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Property = Record<string, any>

type TabId = 'houses_for_sale' | 'land_for_sale' | 'land_for_lease' | 'rentals'

type AllListings = {
  houses_for_sale: Property[]
  land_for_sale: Property[]
  land_for_lease: Property[]
  rentals: Property[]
}

const TABS: { id: TabId; label: string; icon: React.FC<{ className?: string }>; priceColumn: string }[] = [
  { id: 'houses_for_sale', label: 'Houses for Sale', icon: HomeIcon, priceColumn: 'price' },
  { id: 'land_for_sale',   label: 'Land for Sale',   icon: MapIcon,  priceColumn: 'price' },
  { id: 'land_for_lease',  label: 'Land for Lease',  icon: Landmark, priceColumn: 'lease_rate' },
  { id: 'rentals',         label: 'Rentals',          icon: Key,      priceColumn: 'rent' },
]

export default function HomepageListings({ listings }: { listings: AllListings }) {
  const [activeTab, setActiveTab] = useState<TabId>('houses_for_sale')

  const currentTab = TABS.find(t => t.id === activeTab)!
  const properties = listings[activeTab] ?? []

  return (
    <section className="py-24 bg-brand-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-brand-green mb-4">
            Explore Properties
          </h2>
          <p className="text-brand-text-light max-w-2xl mx-auto">
            Browse through our extensive collection of verified real estate listings across Kenya.
          </p>
        </div>

        {/* Tab Bar */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {TABS.map(tab => {
            const Icon = tab.icon
            const isActive = tab.id === activeTab
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm transition-all duration-200 border ${
                  isActive
                    ? 'bg-brand-green text-white border-brand-green shadow-md scale-105'
                    : 'bg-white text-brand-text border-gray-200 hover:border-brand-green/40 hover:text-brand-green hover:shadow-sm'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Property Grid */}
        {properties.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-3xl border border-gray-100">
            <p className="text-xl text-brand-text-light mb-4">No listings available yet in this category.</p>
            <Link
              href={`/browse/${activeTab}`}
              className="inline-flex items-center gap-2 text-brand-green font-semibold hover:text-brand-gold transition-colors"
            >
              Browse all {currentTab.label} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {properties.map(property => {
                const price = property[currentTab.priceColumn]
                return (
                  <Link
                    key={property.id}
                    href={`/property/${activeTab}/${property.id}`}
                    className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-hover hover:border-brand-gold/30 transition-all duration-300 flex flex-col"
                  >
                    {/* Image */}
                    <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
                      {property.image_url && property.image_url.length > 0 ? (
                        <img
                          src={property.image_url[0]}
                          alt={property.property_title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                          <HomeIcon className="w-12 h-12" />
                        </div>
                      )}
                      {/* Price badge */}
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-brand-green shadow-sm">
                        KES {price?.toLocaleString() ?? 'N/A'}
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-4 flex flex-col flex-1">
                      <h3 className="font-heading font-bold text-base text-brand-text group-hover:text-brand-green transition-colors line-clamp-2 mb-2 flex-1">
                        {property.property_title}
                      </h3>
                      <div className="flex items-center text-xs text-brand-text-light mb-4">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-brand-gold shrink-0" />
                        {property.county}
                      </div>
                      <div className="pt-3 border-t border-gray-50 flex items-center justify-between">
                        <span className="text-xs font-semibold text-brand-green group-hover:text-brand-gold transition-colors flex items-center gap-1">
                          View Details <ArrowRight className="w-3 h-3" />
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {new Date(property.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>

            {/* See All link */}
            <div className="text-center mt-10">
              <Link
                href={`/browse/${activeTab}`}
                className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-brand-green text-white font-semibold hover:bg-brand-green/90 hover:shadow-md transition-all duration-200"
              >
                See all {currentTab.label}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
