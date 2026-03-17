'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { LogOut, User as UserIcon, Settings, Home, LayoutDashboard, MessageSquare } from 'lucide-react'

export default function Navigation() {
  const [user, setUser] = useState<User | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase])

  const handleSignout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <nav className="sticky top-0 z-50 w-full bg-brand-bg/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex items-center gap-2 group">
            <Image src="/logo.png" alt="Faidu Logo" width={44} height={44} className="rounded-lg group-hover:scale-105 transition-transform" />
            <div className="flex flex-col">
              <span className="text-2xl font-heading font-bold text-brand-green tracking-tight leading-none">Faidu</span>
              <span className="text-[10px] font-medium text-brand-gold tracking-wider uppercase leading-none mt-1">Property listing made easy</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <Link href="/browse/houses_for_sale" className="text-brand-text font-medium hover:text-brand-green transition-colors">Houses</Link>
            <Link href="/browse/land_for_sale" className="text-brand-text font-medium hover:text-brand-green transition-colors">Land</Link>
            <Link href="/browse/land_for_lease" className="text-brand-text font-medium hover:text-brand-green transition-colors">Land for Lease</Link>
            <Link href="/browse/rentals" className="text-brand-text font-medium hover:text-brand-green transition-colors">Rentals</Link>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link href="/messages" className="p-2 text-brand-text hover:text-brand-green transition-colors hidden sm:block">
                  <MessageSquare className="h-5 w-5" />
                </Link>
                <Link href="/dashboard" className="p-2 text-brand-text hover:text-brand-green transition-colors hidden sm:block">
                  <LayoutDashboard className="h-5 w-5" />
                </Link>
                <button 
                  onClick={handleSignout}
                  className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-brand-text hover:text-brand-green hidden sm:block">Sign In</Link>
                <Link href="/signup" className="px-5 py-2.5 text-sm font-medium text-white bg-brand-green rounded-lg hover:bg-brand-green/90 transition-colors shadow-soft">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
