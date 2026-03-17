import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { updateProfile, softDeleteProperty } from './actions'
import { Trash2, Edit3, User, CheckCircle } from 'lucide-react'
import { PROPERTY_CATEGORIES } from '@/lib/constants'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    redirect('/login')
  }

  // Fetch Profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single()

  // Fetch Ads for all categories
  let allProperties: any[] = []
  
  for (const category of PROPERTY_CATEGORIES) {
    const { data } = await supabase
      .from(category.table)
      .select('id, property_title, price, created_at, is_approved, is_deleted')
      .eq('user_id', session.user.id)
      .eq('is_deleted', false)
      .order('created_at', { ascending: false })
      
    if (data) {
      allProperties = [...allProperties, ...data.map(item => ({ ...item, category: category.id }))]
    }
  }

  // Sort by newest overall
  allProperties.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  return (
    <div className="bg-brand-bg min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-brand-green/10 rounded-full flex items-center justify-center text-brand-green font-bold text-2xl uppercase shadow-inner">
            {profile?.full_name?.charAt(0) || <User />}
          </div>
          <div>
            <h1 className="text-3xl font-heading font-bold text-brand-green flex items-center">
              Welcome, {profile?.full_name || 'User'}
              {profile?.is_verified && <CheckCircle className="w-5 h-5 ml-2 text-blue-500" aria-label="Verified Account" />}
            </h1>
            <p className="text-brand-text-light">{session.user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Profile Management Sidebar */}
          <div className="lg:col-span-1">
            <div className="glass-card p-6 rounded-2xl shadow-soft">
              <h2 className="text-xl font-heading font-bold text-brand-green mb-6">Profile Details</h2>
              
              <form action={async (formData) => {
                "use server"
                await updateProfile(formData)
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-brand-text mb-1">Full Name</label>
                  <input
                    type="text"
                    name="full_name"
                    defaultValue={profile?.full_name || ''}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-brand-text mb-1">Username</label>
                  <input
                    type="text"
                    name="username"
                    defaultValue={profile?.username || ''}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-brand-text mb-1">Telephone</label>
                  <input
                    type="tel"
                    name="telephone"
                    defaultValue={profile?.telephone || ''}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold bg-white"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full mt-4 py-2 bg-brand-green text-white rounded-lg font-medium hover:bg-brand-green/90 transition-colors"
                >
                  Save Changes
                </button>
              </form>
            </div>
          </div>

          {/* Active Properties */}
          <div className="lg:col-span-2">
            <div className="glass-card p-6 rounded-2xl shadow-soft h-full">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-heading font-bold text-brand-green">Your Properties</h2>
                <Link 
                  href="/dashboard/new" 
                  className="px-4 py-2 bg-brand-gold text-white text-sm font-medium rounded-lg hover:bg-brand-gold/90 transition-colors shadow-sm"
                >
                  + Create Ad
                </Link>
              </div>

              {allProperties.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-gray-300 rounded-xl bg-white/50">
                  <p className="text-brand-text-light mb-4">You haven't listed any properties yet.</p>
                  <Link href="/dashboard/new" className="text-brand-green font-medium hover:underline">Start selling today</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {allProperties.map((property) => {
                    const mappedCategory = PROPERTY_CATEGORIES.find(c => c.id === property.category);

                    return (
                    <div key={`${property.category}-${property.id}`} className="flex flex-col sm:flex-row justify-between items-center p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex-1 mb-4 sm:mb-0">
                        <Link href={`/property/${property.category}/${property.id}`} className="font-medium text-brand-text hover:text-brand-green line-clamp-1 block">
                          {property.property_title}
                        </Link>
                        <div className="flex items-center gap-3 mt-1 text-xs">
                          <span className="text-brand-gold font-bold">KES {property.price?.toLocaleString()}</span>
                          <span className="text-gray-400 capitalize">{mappedCategory?.label}</span>
                          <span className={`px-2 py-0.5 rounded-full ${property.is_approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                            {property.is_approved ? 'Approved' : 'Pending Review'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <form action={async () => {
                          "use server"
                          await softDeleteProperty(property.id, mappedCategory?.table || '')
                        }}>
                          <button 
                            type="submit" 
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100 w-full sm:w-auto flex justify-center"
                            aria-label="Delete Listing"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </form>
                      </div>
                    </div>
                  )})}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
