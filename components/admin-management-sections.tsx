'use client'

import { Check, Link2, Megaphone, Send, Trash2, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import useSWR, { mutate } from 'swr'
import {
  type AnnouncementRecord,
  type SessionRequestRecord,
  useMatricLiftStore,
} from '@/lib/store'

const fetcher = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error('This section could not be loaded.')
  return response.json()
}

const controlClass = 'min-h-11 w-full rounded-xl border border-[#cbdced] bg-[#e8f1fa] px-4 py-3 text-lg text-[#0f2748] outline-none transition focus:border-[#1e4fa3] focus:ring-2 focus:ring-[#1e4fa3]/20'
const primaryButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1e4fa3] px-5 py-3 text-lg font-bold text-[#f4f9fd] shadow-sm transition hover:bg-[#173f87] disabled:cursor-not-allowed disabled:opacity-60'
const secondaryButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#cbdced] bg-[#f4f9fd] px-4 py-3 text-lg font-semibold text-[#1e4fa3] transition hover:bg-[#dff0f7]'

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })
}

function useCollection<T extends { isSample?: boolean }>(key: string, url: string, current: T[], setItems: (items: T[]) => void) {
  const { data, error, isLoading } = useSWR<T[]>(key ? url : null, fetcher)
  useEffect(() => {
    if (data && (data.length > 0 || !current.some((item) => item.isSample)) && JSON.stringify(data) !== JSON.stringify(current)) setItems(data)
  }, [current, data, setItems])
  return { error, isLoading }
}

export function AdminManagementSections({ activeTab, onChange, subjectScope }: { activeTab: 'sessions' | 'announcements'; onChange: (message: string) => void; subjectScope: string[] | null }) {
  const allSessionRequests = useMatricLiftStore((state) => state.sessionRequests)
  const sessionRequests = subjectScope ? allSessionRequests.filter((item) => subjectScope.includes(item.subject)) : allSessionRequests
  const setSessionRequests = useMatricLiftStore((state) => state.setSessionRequests)
  const announcements = useMatricLiftStore((state) => state.announcements)
  const setAnnouncements = useMatricLiftStore((state) => state.setAnnouncements)
  const [form, setForm] = useState({ title: '', body: '' })
  const [errorMessage, setErrorMessage] = useState('')
  const [pending, setPending] = useState(false)
  const [respondTo, setRespondTo] = useState<SessionRequestRecord | null>(null)
  const [respondForm, setRespondForm] = useState<{ status: SessionRequestRecord['status']; meetingLink: string; educatorReply: string }>({ status: 'scheduled', meetingLink: '', educatorReply: '' })
  const [respondBusy, setRespondBusy] = useState(false)

  const sessionState = useCollection(activeTab === 'sessions' ? activeTab : '', '/api/admin/session-requests', allSessionRequests, setSessionRequests)
  const announcementState = useCollection(activeTab === 'announcements' ? activeTab : '', '/api/admin/announcements', announcements, setAnnouncements)

  const updateRequestStatus = async (request: SessionRequestRecord, status: SessionRequestRecord['status']) => {
    setErrorMessage('')
    if (request.isSample) {
      setSessionRequests(allSessionRequests.map((item) => item.id === request.id ? { ...item, status } : item))
      onChange('Sample session request updated in this workspace.')
      return
    }
    const response = await fetch(`/api/admin/session-requests/${encodeURIComponent(request.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (!response.ok) {
      setErrorMessage('The request status could not be updated. Please try again.')
      return
    }
    const updated = await response.json() as SessionRequestRecord
    setSessionRequests(allSessionRequests.map((item) => item.id === updated.id ? updated : item))
    await mutate('/api/admin/summary')
    onChange('Session request status updated.')
  }

  const openRespond = (request: SessionRequestRecord) => {
    setRespondTo(request)
    setRespondForm({ status: request.status === 'new' ? 'scheduled' : request.status, meetingLink: request.meetingLink ?? '', educatorReply: request.educatorReply ?? '' })
    setErrorMessage('')
  }

  const saveResponse = async () => {
    if (!respondTo || respondBusy) return
    setRespondBusy(true)
    setErrorMessage('')
    try {
      if (respondTo.isSample) {
        setSessionRequests(allSessionRequests.map((item) => item.id === respondTo.id ? { ...item, ...respondForm } : item))
        setRespondTo(null)
        onChange('Sample session request updated in this workspace.')
        return
      }
      const response = await fetch(`/api/admin/session-requests/${encodeURIComponent(respondTo.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(respondForm),
      })
      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        setErrorMessage(payload?.error || 'The response could not be sent. Please try again.')
        return
      }
      const updated = payload as SessionRequestRecord
      setSessionRequests(allSessionRequests.map((item) => item.id === updated.id ? updated : item))
      setRespondTo(null)
      await mutate('/api/admin/summary')
      onChange('Response sent — the learner can now see the status, link and your message.')
    } finally {
      setRespondBusy(false)
    }
  }

  const saveAnnouncement = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage('')
    setPending(true)
    try {
      const response = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, status: 'published' }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) {
        setErrorMessage(result?.error || 'The announcement could not be published.')
        return
      }
      setAnnouncements([result as AnnouncementRecord, ...announcements.filter((item) => !item.isSample)])
      setForm({ title: '', body: '' })
      await Promise.all([mutate('/api/admin/announcements'), mutate('/api/library/announcements')])
      onChange('Announcement published for learners.')
    } catch {
      setErrorMessage('The announcement could not be published. Please try again.')
    } finally {
      setPending(false)
    }
  }

  const toggleAnnouncement = async (announcement: AnnouncementRecord) => {
    const status = announcement.status === 'published' ? 'draft' : 'published'
    setErrorMessage('')
    if (announcement.isSample) {
      setAnnouncements(announcements.map((item) => item.id === announcement.id ? { ...item, status } : item))
      onChange(status === 'published' ? 'Sample announcement published in this workspace.' : 'Sample announcement saved as a draft.')
      return
    }
    const response = await fetch(`/api/admin/announcements/${encodeURIComponent(announcement.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: announcement.title, body: announcement.body, status }),
    })
    if (!response.ok) {
      setErrorMessage('The announcement status could not be changed.')
      return
    }
    const updated = await response.json() as AnnouncementRecord
    setAnnouncements(announcements.map((item) => item.id === updated.id ? updated : item))
    await Promise.all([mutate('/api/admin/announcements'), mutate('/api/library/announcements')])
    onChange(status === 'published' ? 'Announcement published for learners.' : 'Announcement saved as a draft.')
  }

  const deleteAnnouncement = async (announcement: AnnouncementRecord) => {
    if (!window.confirm(`Delete “${announcement.title}”?`)) return
    setErrorMessage('')
    if (announcement.isSample) {
      setAnnouncements(announcements.filter((item) => item.id !== announcement.id))
      onChange('Sample announcement removed from this workspace.')
      return
    }
    const response = await fetch(`/api/admin/announcements/${encodeURIComponent(announcement.id)}`, { method: 'DELETE' })
    if (!response.ok) {
      setErrorMessage('The announcement could not be deleted.')
      return
    }
    setAnnouncements(announcements.filter((item) => item.id !== announcement.id))
    await Promise.all([mutate('/api/admin/announcements'), mutate('/api/library/announcements')])
    onChange('Announcement deleted.')
  }

  const loadError = activeTab === 'sessions' ? sessionState.error : announcementState.error
  const loading = activeTab === 'sessions' ? sessionState.isLoading : announcementState.isLoading

  return (
    <section className="space-y-6" aria-labelledby={`${activeTab}-heading`}>
      {activeTab === 'sessions' && <>
        <div className="flex items-end justify-between gap-4">
          <div><p className="font-bold uppercase tracking-[0.15em] text-[#14a3a3]">Learner support</p><h2 id="sessions-heading" className="mt-1 text-3xl font-extrabold">Session requests</h2><p className="mt-2 text-lg text-[#536a84]">Review learner preferences and keep each request moving.</p></div>
          <span className="hidden rounded-full bg-[#fff4df] px-4 py-2 text-lg font-bold text-[#765213] sm:inline-flex">{sessionRequests.filter((item) => item.status === 'new').length} new</span>
        </div>
        {errorMessage && <p role="alert" className="rounded-xl bg-[#fff0f2] px-4 py-3 text-lg font-semibold text-[#9a3345]">{errorMessage}</p>}
        {loadError && <p role="alert" className="rounded-xl bg-[#fff0f2] px-4 py-3 text-lg font-semibold text-[#9a3345]">Session requests could not be loaded. Refresh and try again.</p>}
        {loading ? <div className="h-36 animate-pulse rounded-2xl bg-[#dff0f7]" /> : sessionRequests.length ? <div className="overflow-x-auto rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] shadow-sm"><table className="w-full min-w-[880px] border-collapse text-left">
          <thead><tr className="bg-[#e8f1fa] text-base font-bold text-[#536a84]"><th scope="col" className="px-5 py-4">Learner</th><th scope="col" className="px-5 py-4">Subject</th><th scope="col" className="px-5 py-4">Preferred time</th><th scope="col" className="px-5 py-4">Notes</th><th scope="col" className="px-5 py-4">Received</th><th scope="col" className="px-5 py-4">Status</th></tr></thead>
          <tbody>{sessionRequests.map((item) => <tr key={item.id} className="border-t border-[#d4e1ed] align-top">
            <td className="px-5 py-4"><span className="block text-lg font-bold text-[#0f2748]">{item.learnerName}{item.isSample && <span className="ml-2 rounded-full bg-[#fff4df] px-2 py-0.5 text-sm font-bold text-[#765213]">Sample</span>}</span><small className="text-base text-[#536a84]">{item.learnerEmail}{item.learnerPhone ? ` · ${item.learnerPhone}` : ''}</small></td>
            <td className="px-5 py-4 text-lg text-[#35516f]">{item.subject}</td>
            <td className="px-5 py-4 text-lg text-[#35516f]">{item.preferredTime}</td>
            <td className="max-w-56 px-5 py-4 text-base text-[#536a84]">{item.notes || '—'}</td>
            <td className="whitespace-nowrap px-5 py-4 text-base text-[#60758e]">{formatDate(item.createdAt)}</td>
            <td className="px-5 py-4"><div className="flex items-center gap-2"><span className={`rounded-full px-3 py-1 text-base font-bold ${item.status === 'scheduled' ? 'bg-[#dff2e8] text-[#17654f]' : item.status === 'closed' ? 'bg-[#e8f1fa] text-[#60758e]' : item.status === 'contacted' ? 'bg-[#dff0f7] text-[#1e4fa3]' : 'bg-[#fff4df] text-[#8a6010]'}`}>{item.status}</span>{item.meetingLink && <a className="text-[#1e4fa3]" href={item.meetingLink} target="_blank" rel="noreferrer" aria-label="Open session link" title="Session link saved"><Link2 size={17} /></a>}<button className={secondaryButton} onClick={() => openRespond(item)}><Send size={15} /> Respond</button></div></td>
          </tr>)}</tbody>
        </table></div> : <div className="rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-8 text-center text-lg text-[#536a84]">There are no session requests yet.</div>}

        {respondTo && (
          <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0f274866] p-4" onClick={() => setRespondTo(null)}>
            <section className="w-full max-w-lg rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-6 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="respond-heading" onClick={(event) => event.stopPropagation()}>
              <div className="mb-5 flex items-start justify-between gap-3">
                <div><h3 id="respond-heading" className="text-xl font-extrabold">Respond to {respondTo.learnerName}</h3><p className="mt-1 text-lg text-[#60758e]">{respondTo.subject} · {respondTo.preferredTime}</p></div>
                <button className="flex size-11 items-center justify-center rounded-lg text-[#536a84] hover:bg-[#dff0f7]" onClick={() => setRespondTo(null)} aria-label="Close"><X size={18} /></button>
              </div>
              <div className="grid gap-4">
                <label className="block font-semibold">Status<select className={`${controlClass} mt-2`} value={respondForm.status} onChange={(event) => setRespondForm({ ...respondForm, status: event.target.value as SessionRequestRecord['status'] })}><option value="new">New</option><option value="contacted">Contacted</option><option value="scheduled">Scheduled — session confirmed</option><option value="closed">Closed</option></select></label>
                <label className="block font-semibold">Session link <span className="font-normal text-[#60758e]">(optional — e.g. video call or WhatsApp link)</span><input className={`${controlClass} mt-2`} type="url" value={respondForm.meetingLink} onChange={(event) => setRespondForm({ ...respondForm, meetingLink: event.target.value })} placeholder="https://meet.example.com/your-room" /></label>
                <label className="block font-semibold">Message to the learner<textarea className={`${controlClass} mt-2 min-h-24 resize-y`} value={respondForm.educatorReply} onChange={(event) => setRespondForm({ ...respondForm, educatorReply: event.target.value })} placeholder="e.g. Confirmed for Saturday 10:00 — bring your calculator and Term 1 notes." /></label>
              </div>
              {errorMessage && <p role="alert" className="mt-4 rounded-xl bg-[#fff0f2] px-4 py-3 font-semibold text-[#9a3345]">{errorMessage}</p>}
              <div className="mt-5 flex justify-end gap-2">
                <button className={secondaryButton} onClick={() => setRespondTo(null)}>Cancel</button>
                <button className={primaryButton} onClick={() => void saveResponse()} disabled={respondBusy}><Send size={16} /> {respondBusy ? 'Sending…' : 'Send response'}</button>
              </div>
            </section>
          </div>
        )}
      </>}

      {activeTab === 'announcements' && <>
        <div><p className="font-bold uppercase tracking-[0.15em] text-[#14a3a3]">Keep learners in the loop</p><h2 id="announcements-heading" className="mt-1 text-3xl font-extrabold">Announcements</h2><p className="mt-2 text-lg text-[#536a84]">Publish a clear update that appears in the learner home feed.</p></div>
        <form onSubmit={saveAnnouncement} className="rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-5 shadow-sm sm:p-6"><h3 className="text-xl font-extrabold">Write an announcement</h3><div className="mt-4 grid gap-4"><label className="font-semibold">Title<input required maxLength={120} className={`${controlClass} mt-2`} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. New exam revision resources" /></label><label className="font-semibold">Message<textarea required maxLength={2000} className={`${controlClass} mt-2 min-h-32 resize-y`} value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} placeholder="Share the details learners need to know." /></label><div><button className={primaryButton} disabled={pending}><Megaphone size={18} />{pending ? 'Publishing…' : 'Publish announcement'}</button></div></div>{errorMessage && <p role="alert" className="mt-4 rounded-xl bg-[#fff0f2] px-4 py-3 text-lg font-semibold text-[#9a3345]">{errorMessage}</p>}</form>
        {loadError && <p role="alert" className="rounded-xl bg-[#fff0f2] px-4 py-3 text-lg font-semibold text-[#9a3345]">Announcements could not be loaded. Refresh and try again.</p>}
        <div className="space-y-3">{loading ? <div className="h-36 animate-pulse rounded-2xl bg-[#dff0f7]" /> : announcements.map((announcement) => <article key={announcement.id} className="rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-xl font-extrabold">{announcement.title}</h3>{announcement.isSample && <span className="rounded-full bg-[#fff4df] px-3 py-1 text-lg font-bold text-[#765213]">Sample</span>}<span className={`rounded-full px-3 py-1 text-lg font-bold ${announcement.status === 'published' ? 'bg-[#dff2e8] text-[#17654f]' : 'bg-[#e8f1fa] text-[#60758e]'}`}>{announcement.status === 'published' ? 'Published' : 'Draft'}</span></div><p className="mt-2 whitespace-pre-wrap text-lg leading-relaxed text-[#536a84]">{announcement.body}</p><time className="mt-3 block text-lg text-[#60758e]" dateTime={announcement.createdAt}>{formatDate(announcement.createdAt)}</time></div><div className="flex shrink-0 gap-2"><button className={secondaryButton} onClick={() => void toggleAnnouncement(announcement)} aria-label={`${announcement.status === 'published' ? 'Unpublish' : 'Publish'} ${announcement.title}`}>{announcement.status === 'published' ? 'Save draft' : <><Check size={17} /> Publish</>}</button><button className="flex size-11 items-center justify-center rounded-xl border border-[#d4e1ed] bg-[#f4f9fd] text-[#9a3345]" onClick={() => void deleteAnnouncement(announcement)} aria-label={`Delete ${announcement.title}`}><Trash2 size={19} /></button></div></div></article>)}{!loading && !announcements.length && <div className="rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-8 text-center text-lg text-[#536a84]">No announcements yet. Publish your first update above.</div>}</div>
      </>}
    </section>
  )
}
