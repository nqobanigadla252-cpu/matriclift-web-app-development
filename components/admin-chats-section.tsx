'use client'

import { MessageCircle } from 'lucide-react'
import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import { ChatThread, type ChatMessage } from '@/components/chat-thread'

type ThreadRow = {
  id: string
  subject: string
  learnerName: string
  learnerEmail: string
  updatedAt: string
  lastMessage: ChatMessage | null
}

const fetcher = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not load chats.')
  return response.json()
}

export function AdminChatsSection() {
  const { data, error, isLoading } = useSWR<ThreadRow[]>('/api/admin/chats', fetcher, { refreshInterval: 10000 })
  const [openId, setOpenId] = useState<string | null>(null)

  const threads = data ?? []
  const openThread = threads.find((t) => t.id === openId)

  if (openId) {
    return <ChatThread threadId={openId} ownRole="educator" onBack={() => { setOpenId(null); void mutate('/api/admin/chats') }} headerExtra={openThread ? `${openThread.learnerName} · ${openThread.learnerEmail}` : undefined} />
  }

  return (
    <section className="space-y-6" aria-labelledby="chats-heading">
      <div>
        <p className="font-bold uppercase tracking-[0.15em] text-[#14a3a3]">Learner questions</p>
        <h2 id="chats-heading" className="mt-1 text-3xl font-extrabold">Chats</h2>
        <p className="mt-2 text-lg text-[#536a84]">Questions learners asked about your subjects. Open a thread to reply.</p>
      </div>

      {error ? <p role="alert" className="rounded-xl bg-[#fff0f2] px-4 py-3 font-semibold text-[#9a3345]">Chats could not be loaded. Refresh and try again.</p>
      : isLoading ? <div className="h-32 animate-pulse rounded-2xl bg-[#e8f1fa]" />
      : threads.length === 0 ? <div className="rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-8 text-center"><MessageCircle className="mx-auto text-[#1e4fa3]" size={34} /><p className="mt-3 text-lg text-[#536a84]">No learner questions yet. They appear here as soon as a learner asks.</p></div>
      : (
        <div className="overflow-x-auto rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] shadow-sm">
          <table className="w-full min-w-[640px] text-left text-lg">
            <thead><tr className="border-b border-[#d4e1ed] text-base uppercase tracking-wide text-[#60758e]"><th className="px-4 py-3">Learner</th><th className="px-4 py-3">Subject</th><th className="px-4 py-3">Last message</th><th className="px-4 py-3">Updated</th><th className="px-4 py-3" /></tr></thead>
            <tbody className="divide-y divide-[#d4e1ed]">
              {threads.map((thread) => (
                <tr key={thread.id} className="cursor-pointer align-middle transition hover:bg-[#e8f1fa]" onClick={() => setOpenId(thread.id)}>
                  <td className="px-4 py-3"><span className="font-bold text-[#0f2748]">{thread.learnerName}</span><small className="block text-base text-[#60758e]">{thread.learnerEmail}</small></td>
                  <td className="px-4 py-3"><span className="rounded-full bg-[#dff0f7] px-3 py-1 text-base font-bold text-[#1e4fa3]">{thread.subject}</span></td>
                  <td className="max-w-[280px] truncate px-4 py-3 text-[#536a84]">{thread.lastMessage ? `${thread.lastMessage.senderRole === 'educator' ? 'You' : thread.lastMessage.senderName}: ${thread.lastMessage.body}` : '—'}</td>
                  <td className="px-4 py-3 text-[#60758e]">{new Date(thread.updatedAt).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })}</td>
                  <td className="px-4 py-3 text-right"><span className="font-bold text-[#1e4fa3]">Open →</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
