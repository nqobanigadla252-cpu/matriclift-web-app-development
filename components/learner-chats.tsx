'use client'

import { MessageCircle, Send } from 'lucide-react'
import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import { ChatThread, type ChatMessage } from '@/components/chat-thread'

type ThreadRow = {
  id: string
  subject: string
  learnerName: string
  updatedAt: string
  lastMessage: ChatMessage | null
}

const fetcher = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not load chats.')
  return response.json()
}

export function LearnerChats({ subjects }: { subjects: string[] }) {
  const { data, error, isLoading } = useSWR<ThreadRow[]>('/api/chats', fetcher, { refreshInterval: 10000 })
  const [openId, setOpenId] = useState<string | null>(null)
  const [asking, setAsking] = useState(false)
  const [subject, setSubject] = useState(subjects[0] ?? '')
  const [question, setQuestion] = useState('')
  const [pending, setPending] = useState(false)
  const [formError, setFormError] = useState('')

  const threads = data ?? []

  const ask = async () => {
    if (!subject || !question.trim() || pending) return
    setPending(true)
    setFormError('')
    try {
      const response = await fetch('/api/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, body: question }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error ?? 'Could not send.')
      setQuestion('')
      setAsking(false)
      await mutate('/api/chats')
      setOpenId(payload.id)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Your question could not be sent.')
    } finally {
      setPending(false)
    }
  }

  if (openId) {
    return <ChatThread threadId={openId} ownRole="learner" onBack={() => { setOpenId(null); void mutate('/api/chats') }} headerExtra="Your educator team" />
  }

  return (
    <>
      <div className="section-heading page-heading">
        <div><span className="eyebrow">ASK A TEACHER</span><h1 className="page-title">Questions &amp; chats</h1><p>Ask a question about any of your subjects — an educator will reply right here.</p></div>
        <button className="primary-button" onClick={() => setAsking((v) => !v)}><MessageCircle size={16} /> New question</button>
      </div>

      {asking && (
        <div className="chat-ask">
          <label>Subject
            <select value={subject} onChange={(e) => setSubject(e.target.value)}>
              {subjects.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label>Your question
            <textarea rows={3} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="e.g. I don't understand how to factorise when a ≠ 1…" />
          </label>
          {formError && <p role="alert" className="chat-error">{formError}</p>}
          <button className="primary-button" onClick={() => void ask()} disabled={pending || !question.trim()}><Send size={15} /> {pending ? 'Sending…' : 'Send question'}</button>
        </div>
      )}

      {error ? <div className="empty-state"><div><MessageCircle size={25} /></div><h3>Chats could not load</h3><p>Check your connection and refresh.</p></div>
      : isLoading ? <div className="file-list">{[1, 2].map((i) => <div key={i} className="file-row quiz-skeleton" />)}</div>
      : threads.length === 0 ? <div className="empty-state"><div><MessageCircle size={25} /></div><h3>No questions yet</h3><p>Ask your first question and an educator will answer it here.</p></div>
      : (
        <div className="file-list">
          {threads.map((thread) => (
            <button className="file-row chat-thread-row" key={thread.id} onClick={() => setOpenId(thread.id)}>
              <div className="file-type-icon"><MessageCircle size={20} /></div>
              <div className="file-details">
                <strong>{thread.subject}</strong>
                <div><span>{thread.lastMessage ? `${thread.lastMessage.senderRole === 'educator' ? thread.lastMessage.senderName : 'You'}: ${thread.lastMessage.body.slice(0, 60)}${thread.lastMessage.body.length > 60 ? '…' : ''}` : 'No messages yet'}</span></div>
              </div>
              <span className="chat-time">{new Date(thread.updatedAt).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })}</span>
            </button>
          ))}
        </div>
      )}
    </>
  )
}
