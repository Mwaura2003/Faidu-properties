import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { MessageSquare, ExternalLink, LifeBuoy } from 'lucide-react'
import { PROPERTY_CATEGORIES, SUPPORT_CONTEXT_ID } from '@/lib/constants'

export default async function MessagesPage() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    redirect('/login')
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .maybeSingle()

  if (profileError) console.error('Error fetching user profile:', profileError)

  const isAdmin = profile?.role === 'admin' || profile?.role === 'moderator'

  // Fetch all messages where current user is involved to aggregate threads
  const { data: messages, error } = await supabase
    .from('messages')
    .select('*, sender:sender_id(full_name), receiver:receiver_id(full_name)')
    .or(`sender_id.eq.${session.user.id},receiver_id.eq.${session.user.id}`)
    .order('created_at', { ascending: false })

  // Aggregate by conversation (property + distinct user)
  const threadsMap = new Map()

  if (messages) {
    for (const msg of messages) {
      let context_id = null;
      let context_category = null;
      
      if (msg.house_ad_id === SUPPORT_CONTEXT_ID || msg.land_ad_id === SUPPORT_CONTEXT_ID || msg.land_for_lease_id === SUPPORT_CONTEXT_ID || msg.rental_ad_id === SUPPORT_CONTEXT_ID || (!msg.house_ad_id && !msg.land_ad_id && !msg.land_for_lease_id && !msg.rental_ad_id)) {
        context_id = SUPPORT_CONTEXT_ID;
        context_category = 'support';
      }
      else if (msg.house_ad_id) { context_id = msg.house_ad_id; context_category = 'houses_for_sale'; }
      else if (msg.land_ad_id) { context_id = msg.land_ad_id; context_category = 'land_for_sale'; }
      else if (msg.land_for_lease_id) { context_id = msg.land_for_lease_id; context_category = 'land_for_lease'; }
      else if (msg.rental_ad_id) { context_id = msg.rental_ad_id; context_category = 'rentals'; }

      // We allow support messages with context_id as SUPPORT_CONTEXT_ID
      if (!context_id) continue;

      const otherPersonId = msg.sender_id === session.user.id ? msg.receiver_id : msg.sender_id;
      const threadKey = `${context_id}_${otherPersonId}`;

      if (!threadsMap.has(threadKey)) {
        const otherPerson = msg.sender_id === session.user.id ? msg.receiver : msg.sender
        
        threadsMap.set(threadKey, {
          thread_key: threadKey,
          context_id: context_id,
          context_category: context_category,
          other_person_name: (context_category === 'support' && !isAdmin) ? 'Faidu Support' : (otherPerson?.full_name || 'Anonymous User'),
          last_message: msg.message,
          last_message_at: msg.created_at,
          unread: msg.receiver_id === session.user.id && !msg.is_read // Very simplistic unread check based on last message
        })
      }
    }
  }

  const threads = Array.from(threadsMap.values())

  return (
    <div className="bg-brand-bg min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="flex items-center gap-4 mb-8">
          <MessageSquare className="w-10 h-10 text-brand-green" />
          <div>
            <h1 className="text-3xl font-heading font-bold text-brand-green">Your Inbox</h1>
            <p className="text-brand-text-light">Continue chatting about properties here.</p>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl shadow-soft">
          {threads.length === 0 ? (
             <div className="text-center py-16 text-brand-text-light">
               <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
               <p>You have no active conversations yet.</p>
               <Link href="/" className="text-brand-green font-medium hover:underline mt-2 inline-block">Browse properties to start chatting</Link>
             </div>
          ) : (
            <div className="space-y-4">
              {threads.map((thread) => {
                const isSupport = thread.context_category === 'support'
                const matchedCategory = PROPERTY_CATEGORIES.find(c => c.id === thread.context_category)
                const routeCategory = isSupport ? 'support' : (matchedCategory ? matchedCategory.id : thread.context_category)

                return (
                  <Link 
                    key={thread.thread_key} 
                    href={isSupport ? '/support' : `/property/${routeCategory}/${thread.context_id}`}
                    className={`block p-4 rounded-xl border transition-all hover:shadow-md ${thread.unread ? 'bg-green-50/50 border-green-200' : 'bg-white border-gray-100'}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {isSupport && <LifeBuoy className="w-4 h-4 text-brand-gold" />}
                          <h3 className="font-bold text-brand-text">{thread.other_person_name}</h3>
                          {thread.unread && <span className="w-2 h-2 bg-brand-gold rounded-full inline-block"></span>}
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-1">{thread.last_message}</p>
                        <div className="text-xs text-brand-green font-medium mt-2 flex items-center">
                           {isSupport ? <MessageSquare className="w-3 h-3 mr-1" /> : <ExternalLink className="w-3 h-3 mr-1" />}
                           {isSupport ? 'Open Support Chat' : 'View Property Chat'}
                        </div>
                      </div>
                      <div className="text-xs text-gray-400 whitespace-nowrap ml-4">
                        {new Date(thread.last_message_at).toLocaleDateString()}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
