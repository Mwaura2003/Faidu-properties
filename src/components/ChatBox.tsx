'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function ChatBox({ 
  receiverId, 
  senderId, 
  contextId, 
  contextCategory 
}: { 
  receiverId: string, 
  senderId: string, 
  contextId: string,
  contextCategory: string
}) {
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const supabase = createClient()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // 1. Fetch initial messages
    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${senderId},receiver_id.eq.${receiverId}),and(sender_id.eq.${receiverId},receiver_id.eq.${senderId})`)
        .eq(
          contextCategory === 'houses_for_sale' ? 'house_ad_id' 
          : contextCategory === 'land_for_sale' ? 'land_ad_id' 
          : contextCategory === 'land_for_lease' ? 'land_for_lease_id' 
          : 'rental_ad_id', 
          contextId
        )
        .order('created_at', { ascending: true })
      
      if (data) setMessages(data)
    }

    fetchMessages()

    // 2. Subscribe to real-time changes
    const channel = supabase
      .channel(`chat:${senderId}:${receiverId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          const newMsg = payload.new;
          // Only add if it's part of THIS conversation
          const isFromOther = newMsg.sender_id === receiverId && newMsg.receiver_id === senderId;
          const isFromMe = newMsg.sender_id === senderId && newMsg.receiver_id === receiverId;
          
          if (isFromOther || isFromMe) {
            setMessages((current) => {
              // Prevent duplicates (in case of double triggers)
              if (current.find(m => m.id === newMsg.id)) return current;
              return [...current, newMsg];
            })
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [senderId, receiverId, contextId, contextCategory])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || isSending) return

    setIsSending(true)
    
    // Determine the correct context ID column based on category
    let contextColumn = '';
    if (contextCategory === 'houses_for_sale') contextColumn = 'house_ad_id';
    else if (contextCategory === 'land_for_sale') contextColumn = 'land_ad_id';
    else if (contextCategory === 'land_for_lease') contextColumn = 'land_for_lease_id';
    else if (contextCategory === 'rentals') contextColumn = 'rental_ad_id';
    
    const insertData: any = {
      sender_id: senderId,
      receiver_id: receiverId,
      message: newMessage,
    };

    if (contextColumn && contextId !== '00000000-0000-0000-0000-000000000000') {
      insertData[contextColumn] = contextId;
    }

    const { error } = await supabase.from('messages').insert(insertData)

    if (error) {
      console.error('Error saving message:', error)
      alert('Failed to send message. Please try again.')
    } else {
      setNewMessage('')
    }
    
    setIsSending(false)
  }

  return (
    <div className="flex flex-col h-[400px]">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-400 text-sm text-center px-4">
            No messages yet. Send a message to start the conversation!
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex flex-col ${msg.sender_id === senderId ? 'items-end' : 'items-start'}`}
            >
              <div 
                className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm ${
                  msg.sender_id === senderId 
                    ? 'bg-brand-green text-white rounded-br-sm shadow-sm' 
                    : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm shadow-sm'
                }`}
              >
                {msg.message}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="border-t border-gray-100 p-3 bg-white">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 text-sm border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-transparent"
            disabled={isSending}
          />
          <button 
            type="submit" 
            disabled={isSending || !newMessage.trim()}
            className="p-2 bg-brand-gold text-white rounded-full hover:bg-brand-gold/90 disabled:opacity-50 transition-colors shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  )
}
