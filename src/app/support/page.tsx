import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Mail, MessageSquare, Phone, LifeBuoy, ShieldCheck } from 'lucide-react'
import ChatBox from '@/components/ChatBox'
import { SUPPORT_CONTEXT_ID } from '@/lib/constants'

export default async function SupportPage() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  // Fetch an admin to route support to
  const { data: admin, error: adminError } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'admin')
    .limit(1)
    .maybeSingle()

  if (adminError) console.error('Error fetching admin for support:', adminError)

  return (
    <div className="bg-brand-bg min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-16 md:py-24">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-4 bg-brand-gold/10 text-brand-gold rounded-3xl mb-6 border border-brand-gold/20">
            <LifeBuoy className="w-10 h-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-heading font-extrabold text-brand-green mb-4">Help Center</h1>
          <p className="text-brand-text-light text-lg max-w-2xl mx-auto">
            Need assistance or have questions about Faidu? Our team is here to help you get the most out of our platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* Live Chat Section */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-soft overflow-hidden flex flex-col h-[500px]">
            <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-brand-green text-white">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5" />
                <h3 className="font-bold">Live Support Chat</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">Online</span>
              </div>
            </div>
            
            <div className="flex-1 overflow-hidden">
              {session ? (
                admin ? (
                  <ChatBox 
                    senderId={session.user.id} 
                    receiverId={admin.id} 
                    contextId={SUPPORT_CONTEXT_ID} 
                    contextCategory="support" 
                  />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center p-8 text-center text-gray-400">
                    <ShieldCheck className="w-10 h-10 mb-4 opacity-20" />
                    <p>Support team is currently offline. Please try email support instead.</p>
                  </div>
                )
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-4 text-brand-green/30">
                    <MessageSquare className="w-8 h-8" />
                  </div>
                  <h4 className="font-bold text-brand-green mb-2">Sign in to Chat</h4>
                  <p className="text-sm text-brand-text-light mb-6">
                    Live chat is exclusive to registered users. Sign in to start a conversation with our team.
                  </p>
                  <Link 
                    href="/login" 
                    className="px-6 py-2 bg-brand-gold text-white rounded-full text-sm font-bold shadow-sm hover:bg-brand-gold/90 transition-colors"
                  >
                    Sign In Now
                  </Link>
                </div>
              )}
            </div>
          </div>

            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-soft hover:shadow-hover transition-all group flex flex-col justify-center">
              <div className="w-12 h-12 bg-brand-green/10 text-brand-green rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-heading font-bold text-brand-green mb-3">Email Support</h3>
              <p className="text-brand-text-light mb-6">
                Send us an email and we&apos;ll get back to you within 24 hours.
              </p>
              <a 
                href="mailto:gyrex.consulting@gmail.com" 
                className="text-brand-gold font-bold hover:underline flex items-center gap-2"
              >
                gyrex.consulting@gmail.com
                <span>&rarr;</span>
              </a>
            </div>
        </div>
      </div>
    </div>
  )
}
