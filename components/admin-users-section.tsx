'use client'

import { GraduationCap, KeyRound, ShieldCheck, Trash2, UserRound, Users } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import useSWR, { mutate } from 'swr'

export const allSubjects = [
  'Mathematics', 'Accounting', 'Mathematical Literacy', 'Physical Sciences',
  'Economics', 'Life Sciences', 'Geography', 'Business Studies',
]

type ManagedUser = {
  id: string
  name: string
  email: string
  role: 'admin' | 'educator' | 'learner' | string
  subjects: string[]
  createdAt: string
}

const fetcher = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error('This section could not be loaded.')
  return response.json()
}

const controlClass = 'min-h-11 w-full rounded-xl border border-[#cbdced] bg-[#e8f1fa] px-4 py-3 text-lg text-[#0f2748] outline-none transition focus:border-[#1e4fa3] focus:ring-2 focus:ring-[#1e4fa3]/20'
const primaryButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1e4fa3] px-5 py-3 text-lg font-bold text-[#f4f9fd] shadow-sm transition hover:bg-[#173f87] disabled:cursor-not-allowed disabled:opacity-60'
const dangerButton = 'flex size-11 items-center justify-center rounded-xl border border-[#e3b9bf] bg-[#fff0f2] text-[#933b4b] transition hover:bg-[#ffe3e7]'
const secondaryButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#cbdced] bg-[#f4f9fd] px-4 py-3 text-lg font-semibold text-[#1e4fa3] transition hover:bg-[#dff0f7]'

const roleMeta: Record<string, { label: string; badge: string; icon: typeof ShieldCheck }> = {
  admin: { label: 'Admin', badge: 'bg-[#1e4fa3] text-[#f4f9fd]', icon: ShieldCheck },
  educator: { label: 'Teacher', badge: 'bg-[#dff2e8] text-[#17654f]', icon: GraduationCap },
  learner: { label: 'Student', badge: 'bg-[#dff0f7] text-[#1e4fa3]', icon: UserRound },
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function AdminUsersSection({ currentAdminId, onChange }: { currentAdminId: string; onChange: (message: string) => void }) {
  const { data, error, isLoading } = useSWR<ManagedUser[]>('/api/admin/users', fetcher)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'learner' as 'learner' | 'educator' | 'admin', subjects: [] as string[] })
  const [formError, setFormError] = useState('')
  const [pending, setPending] = useState(false)
  const [created, setCreated] = useState<ManagedUser | null>(null)
  const [resetFor, setResetFor] = useState<string | null>(null)
  const [resetPassword, setResetPassword] = useState('')
  const [resetBusy, setResetBusy] = useState(false)

  const usersList = data ?? []

  const toggleSubject = (subject: string) => {
    setForm((current) => ({
      ...current,
      subjects: current.subjects.includes(subject) ? current.subjects.filter((item) => item !== subject) : [...current.subjects, subject],
    }))
  }

  const createAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')
    setCreated(null)
    setPending(true)
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password, role: form.role, subjects: form.role === 'admin' ? [] : form.subjects }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) {
        setFormError(result?.error || 'The account could not be created.')
        return
      }
      setCreated(result as ManagedUser)
      setForm({ name: '', email: '', password: '', role: 'learner', subjects: [] })
      await mutate('/api/admin/users')
      onChange(`Account created for ${result.email}. Share the password with them so they can sign in.`)
    } catch {
      setFormError('The account could not be created. Please try again.')
    } finally {
      setPending(false)
    }
  }

  const changeRole = async (user: ManagedUser, role: string) => {
    const response = await fetch(`/api/admin/users/${encodeURIComponent(user.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    })
    if (response.ok) {
      await mutate('/api/admin/users')
      onChange(`${user.name} is now ${roleMeta[role]?.label ?? role}.`)
    } else {
      const result = await response.json().catch(() => null)
      setFormError(result?.error || 'The role could not be changed.')
    }
  }

  const resetUserPassword = async (user: ManagedUser) => {
    if (resetPassword.length < 8) { setFormError('Password must be at least 8 characters.'); return }
    setResetBusy(true)
    setFormError('')
    const response = await fetch('/api/admin/users/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, password: resetPassword }),
    })
    setResetBusy(false)
    if (response.ok) {
      setResetFor(null)
      setResetPassword('')
      onChange(`Password reset for ${user.email}. They will need to sign in again.`)
    } else {
      const result = await response.json().catch(() => null)
      setFormError(result?.error || 'The password could not be reset.')
    }
  }

  const deleteUser = async (user: ManagedUser) => {
    if (!window.confirm(`Delete the account for ${user.email}? Their sign-in will stop working immediately.`)) return
    const response = await fetch(`/api/admin/users/${encodeURIComponent(user.id)}`, { method: 'DELETE' })
    if (response.ok) {
      await mutate('/api/admin/users')
      onChange(`Account for ${user.email} deleted.`)
    } else {
      const result = await response.json().catch(() => null)
      setFormError(result?.error || 'The account could not be deleted.')
    }
  }

  return (
    <section className="space-y-6" aria-labelledby="users-heading">
      <div><p className="font-bold uppercase tracking-[0.15em] text-[#14a3a3]">Who can use MatricLift</p><h2 id="users-heading" className="mt-1 text-3xl font-extrabold">Users &amp; access</h2><p className="mt-2 text-lg text-[#536a84]">Create sign-in accounts for teachers and students, and control what each account can do.</p></div>

      <form onSubmit={createAccount} className="rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#dff0f7] text-[#1e4fa3]"><KeyRound size={20} /></span><div><h3 className="text-xl font-extrabold">Create an account</h3><p className="mt-1 text-lg text-[#60758e]">Set a temporary password — the person uses it to sign in, and can change it later.</p></div></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="font-semibold">Full name<input required maxLength={120} className={`${controlClass} mt-2`} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Thandi Mokoena" /></label>
          <label className="font-semibold">Email<input required type="email" autoComplete="off" className={`${controlClass} mt-2`} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="name@example.co.za" /></label>
          <label className="font-semibold">Temporary password<input required minLength={8} type="text" autoComplete="off" className={`${controlClass} mt-2`} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="At least 8 characters" /></label>
          <fieldset><legend className="font-semibold">Account type</legend><div className="mt-2 flex flex-wrap gap-2">{(['learner', 'educator', 'admin'] as const).map((value) => <button type="button" key={value} onClick={() => setForm({ ...form, role: value })} className={`flex min-h-11 items-center gap-2 rounded-xl border px-4 font-bold transition ${form.role === value ? 'border-[#1e4fa3] bg-[#1e4fa3] text-[#f4f9fd]' : 'border-[#cbdced] bg-[#e8f1fa] text-[#35516f]'}`}>{value === 'learner' ? 'Student' : value === 'educator' ? 'Teacher' : 'Admin'}</button>)}</div></fieldset>
          {form.role !== 'admin' && <fieldset className="sm:col-span-2"><legend className="font-semibold">{form.role === 'learner' ? 'Subjects this student will see' : 'Subjects this teacher can manage'}</legend><div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{allSubjects.map((subject) => <label key={subject} className="flex min-h-11 items-center gap-3 rounded-xl bg-[#e8f1fa] px-4"><input type="checkbox" className="size-5 accent-[#1e4fa3]" checked={form.subjects.includes(subject)} onChange={() => toggleSubject(subject)} /><span>{subject}</span></label>)}</div></fieldset>}
          {form.role === 'educator' && <p className="rounded-xl bg-[#e8f1fa] px-4 py-3 text-lg text-[#536a84] sm:col-span-2">Teachers sign in at <strong>/admin/login</strong> and can upload materials, manage educators and publish announcements.</p>}
          {form.role === 'admin' && <p className="rounded-xl bg-[#fff4df] px-4 py-3 text-lg text-[#765213] sm:col-span-2">Admins get everything teachers can do, plus this Users screen — they can create and delete accounts.</p>}
        </div>
        {formError && <p role="alert" className="mt-4 rounded-xl bg-[#fff0f2] px-4 py-3 text-lg font-semibold text-[#9a3345]">{formError}</p>}
        {created && <p role="status" className="mt-4 rounded-xl bg-[#e5f6f1] px-4 py-3 text-lg font-semibold text-[#145e58]">Done — {created.name} can now sign in with {created.email} and the password you set.</p>}
        <div className="mt-5"><button className={primaryButton} disabled={pending}><Users size={18} />{pending ? 'Creating…' : 'Create account'}</button></div>
      </form>

      <div>
        <h3 className="mb-3 text-xl font-extrabold">All accounts <span className="ml-1 text-lg font-semibold text-[#60758e]">{usersList.length}</span></h3>
        {error && <p role="alert" className="rounded-xl bg-[#fff0f2] px-4 py-3 text-lg font-semibold text-[#9a3345]">Accounts could not be loaded. Refresh and try again.</p>}
        {isLoading ? <div className="h-36 animate-pulse rounded-2xl bg-[#dff0f7]" /> : usersList.length ? <ul className="space-y-3">{usersList.map((user) => { const meta = roleMeta[user.role] ?? roleMeta.learner; const Icon = meta.icon; const isSelf = user.id === currentAdminId; return <li key={user.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-5 shadow-sm">
          <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${meta.badge}`}><Icon size={22} /></span>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><strong className="text-lg">{user.name}</strong><span className={`rounded-full px-3 py-1 text-sm font-bold ${meta.badge}`}>{meta.label}</span>{isSelf && <span className="rounded-full bg-[#e8f1fa] px-3 py-1 text-sm font-bold text-[#60758e]">You</span>}</div><p className="mt-1 break-all text-lg text-[#536a84]">{user.email}</p>{user.subjects.length > 0 && <p className="mt-1 text-base text-[#60758e]">{user.subjects.join(' · ')}</p>}</div>
          <div className="flex items-center gap-2"><span className="hidden text-base text-[#60758e] sm:inline">Joined {formatDate(user.createdAt)}</span>{!isSelf && <><select aria-label={`Change role for ${user.name}`} className="min-h-11 rounded-xl border border-[#cbdced] bg-[#e8f1fa] px-3 text-lg font-semibold" value={user.role} onChange={(event) => void changeRole(user, event.target.value)}><option value="learner">Student</option><option value="educator">Teacher</option><option value="admin">Admin</option></select><button className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#cbdced] bg-[#f4f9fd] px-4 font-semibold text-[#1e4fa3] transition hover:bg-[#dff0f7]" onClick={() => { setResetFor(resetFor === user.id ? null : user.id); setResetPassword(''); setFormError('') }}><KeyRound size={17} /> Reset password</button><button className={dangerButton} onClick={() => void deleteUser(user)} aria-label={`Delete ${user.name}`}><Trash2 size={19} /></button></>}</div>
          {resetFor === user.id && <div className="flex w-full flex-wrap items-center gap-3 rounded-xl bg-[#e8f1fa] p-4"><input type="text" autoComplete="new-password" minLength={8} className="min-h-11 min-w-64 flex-1 rounded-xl border border-[#cbdced] bg-white px-4 text-lg text-[#0f2748] outline-none focus:border-[#1e4fa3]" placeholder={`New password for ${user.name}`} value={resetPassword} onChange={(event) => setResetPassword(event.target.value)} /><button className={primaryButton} disabled={resetBusy} onClick={() => void resetUserPassword(user)}>{resetBusy ? 'Saving…' : 'Save new password'}</button><button className={secondaryButton} onClick={() => { setResetFor(null); setResetPassword('') }}>Cancel</button></div>}
        </li> })}</ul> : <div className="rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-8 text-center text-lg text-[#536a84]">No accounts yet.</div>}
      </div>
    </section>
  )
}
