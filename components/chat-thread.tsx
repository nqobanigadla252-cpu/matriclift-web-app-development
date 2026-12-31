'use client'

import { ArrowLeft, Send } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import useSWR, { mutate } from 'swr'

export type ChatMessage = {
  id: string
  threadId: string
  senderId: string
  senderName: string
  senderRole: 'learner' | 'educator'
  body: string
  createdAt: string
}

type ThreadResponse = {
  thread: { id: string; subject: string; learnerName: string }
  messages: ChatMessage[]
}

const fetcher = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not load chat.')
  return response.json()
}

// Shared conversation view for learners and educators. `ownRole` decides which
// bubbles sit on the right. Polls every 8s for new messages.
export function ChatThread({ threadId, ownRole, onBack, headerExtra }: {
  threadId: string
  ownRole: 'learner' | 'educator'
  onBack: () => void
  headerExtra?: ReactNode
}) {
  const { data, error } = useSWR<ThreadResponse>(`/api/chats/${threadId}/messages`, fetcher, { refreshInterval: 8000 })
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  const messages = data?.messages ?? []

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages.length])

  const send = async () => {
    const text = draft.trim()
    if (!text || sending) return
    setSending(true)
    setSendError('')
    try {
      const response = await fetch(`/api/chats/${threadId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: text }),
      })
      if (!response.ok) throw new Error()
      setDraft('')
      await mutate(`/api/chats/${threadId}/messages`)
    } catch {
      setSendError('Message could not be sent. Try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="chat-panel">
      <div className="chat-top">
        <button className="chat-back" onClick={onBack} aria-label="Back to chats"><ArrowLeft size={17} /></button>
        <div className="chat-top-info">
          <strong>{data?.thread.subject ?? 'Chat'}</strong>
          <small>{headerExtra ?? data?.thread.learnerName}</small>
        </div>
      </div>

      <div className="chat-list" ref={listRef} aria-live="polite">
        {error && <p className="chat-note">Messages could not be loaded.</p>}
        {!error && messages.length === 0 && <p className="chat-note">No messages yet — say hello.</p>}
        {messages.map((msg) => (
          <div key={msg.id} className={`chat-msg ${msg.senderRole === ownRole ? 'chat-mine' : ''}`}>
            <div className="chat-bubble">
              {msg.senderRole !== ownRole && <small className="chat-sender">{msg.senderName}</small>}
              <p>{msg.body}</p>
              <time>{new Date(msg.createdAt).toLocaleString('en-ZA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</time>
            </div>
          </div>
        ))}
      </div>

      {sendError && <p role="alert" className="chat-error">{sendError}</p>}
      <div className="chat-input">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send() } }}
          placeholder="Type your message…"
          aria-label="Type your message"
        />
        <button onClick={() => void send()} disabled={sending || !draft.trim()} aria-label="Send message"><Send size={17} /></button>
      </div>
    </div>
  )
}
