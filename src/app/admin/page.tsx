import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ShieldCheck, XCircle, CheckCircle, ExternalLink } from 'lucide-react'
import { PROPERTY_CATEGORIES } from '@/lib/constants'
import { approveProperty, rejectProperty, toggleUserVerification } from './actions'

export default async function AdminDashboardPage() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    redirect('/login')
  }

  // Check Role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single()

  if (!profile || (profile.role !== 'admin' && profile.role !== 'moderator')) {
    redirect('/dashboard?message=Unauthorized access to admin area')
  }

  // Fetch Pending Approvals
  let pendingProperties: any[] = []
  
  for (const category of PROPERTY_CATEGORIES) {
    const { data } = await supabase
      .from(category.table)
      .select('id, property_title, price, created_at, is_approved, is_deleted, user_id, description, county')
      .eq('is_approved', false)
      .eq('is_deleted', false) // Only fetch un-deleted AND un-approved
      .order('created_at', { ascending: true }) // Oldest first for queue
      
    if (data) {
      pendingProperties = [...pendingProperties, ...data.map(item => ({ ...item, category: category.id, table: category.table }))]
    }
  }

  // Sort by oldest in queue overall
  pendingProperties.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

  // Fetch recent users for verification management
  const { data: recentUsers } = await supabase
    .from('profiles')
    .select('id, full_name, email, telephone, is_verified, created_at')
    .order('created_at', { ascending: false })
    .limit(20)

  return (
    <div className="bg-brand-bg min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 flex items-center">
          <ShieldCheck className="w-10 h-10 text-brand-gold mr-4" />
          <div>
            <h1 className="text-3xl font-heading font-bold text-brand-green">Moderation Dashboard</h1>
            <p className="text-brand-text-light mt-1">Manage platform content and verify users</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          
          {/* Pending Content Queue */}
          <div className="xl:col-span-2 space-y-6">
            <h2 className="text-xl font-heading font-bold text-brand-green flex items-center">
              Pending Approvals <span className="ml-3 bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm">{pendingProperties.length} items</span>
            </h2>

            {pendingProperties.length === 0 ? (
              <div className="glass-card p-12 rounded-2xl shadow-soft text-center text-brand-text-light">
                <ShieldCheck className="w-12 h-12 mx-auto mb-4 text-green-200" />
                <p>The queue is completely clear. Great job!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingProperties.map((property) => (
                  <div key={`${property.category}-${property.id}`} className="glass-card p-6 rounded-2xl shadow-soft border-l-4 border-yellow-400">
                    <div className="flex flex-col sm:flex-row justify-between gap-4">
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs uppercase font-bold tracking-wider text-gray-500 bg-gray-100 px-2 py-1 rounded">
                            {property.category.replace(/_/g, ' ')}
                          </span>
                          <span className="text-xs text-gray-400">{new Date(property.created_at).toLocaleString()}</span>
                        </div>
                        <h3 className="font-bold text-lg text-brand-text">{property.property_title}</h3>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{property.description}</p>
                        <div className="mt-3 flex items-center gap-4 text-sm font-medium">
                          <span className="text-brand-green">{property.county}</span>
                          <span className="text-brand-gold">KES {property.price?.toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="flex sm:flex-col gap-2 min-w-[120px]">
                        <form action={async () => {
                          "use server"
                          await approveProperty(property.id, property.table)
                        }} className="flex-1">
                          <button 
                            type="submit" 
                            className="w-full py-2 bg-brand-green text-white rounded-lg font-medium hover:bg-brand-green/90 transition-colors flex items-center justify-center text-sm shadow-sm"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" /> Approve
                          </button>
                        </form>
                        <form action={async () => {
                          "use server"
                          await rejectProperty(property.id, property.table)
                        }} className="flex-1">
                          <button 
                            type="submit" 
                            className="w-full py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg font-medium hover:bg-red-100 transition-colors flex items-center justify-center text-sm"
                          >
                            <XCircle className="w-4 h-4 mr-2" /> Reject
                          </button>
                        </form>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* User Management */}
          <div className="xl:col-span-1">
             <div className="glass-card p-6 rounded-2xl shadow-soft sticky top-24">
              <h2 className="text-xl font-heading font-bold text-brand-green mb-6">Recent Users</h2>
              
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {recentUsers?.map(user => (
                  <div key={user.id} className="p-4 bg-white rounded-xl border border-gray-100 flex items-center justify-between shadow-sm">
                    <div className="truncate pr-4">
                      <div className="font-medium text-sm text-brand-text truncate">{user.full_name || 'No Name'}</div>
                      <div className="text-xs text-gray-400 truncate">{user.telephone || 'No phone'}</div>
                    </div>
                    
                    <form action={async () => {
                      "use server"
                      await toggleUserVerification(user.id, user.is_verified)
                    }}>
                      <button 
                        type="submit"
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                          user.is_verified 
                            ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' 
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {user.is_verified ? 'Verified' : 'Verify'}
                      </button>
                    </form>
                  </div>
                ))}
              </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  )
}
