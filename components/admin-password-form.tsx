'use client'

import { useState, type FormEvent } from 'react'
import { Check, KeyRound, LoaderCircle } from 'lucide-react'
import { authClient } from '@/lib/auth-client'

export function AdminPasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.')
      return
    }

    setBusy(true)
    try {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      })
      if (result.error) {
        setError('Password update failed. Check your current password and try again.')
        return
      }
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setSuccess('Your password has been updated. Other sessions have been signed out.')
    } catch {
      setError('We could not update your password right now. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="max-w-2xl rounded-2xl border border-[#dce2f2] bg-white p-5 shadow-sm sm:p-6" aria-labelledby="password-heading">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#e8e9ff] text-[#5146d8]"><KeyRound size={20} /></span>
        <div>
          <h3 id="password-heading" className="text-xl font-extrabold">Change password</h3>
          <p className="mt-1 text-lg text-[#66708f]">Verify your current password before choosing a new one.</p>
        </div>
      </div>
      <form onSubmit={submit} className="mt-5 grid gap-4">
        <label className="grid gap-2 font-semibold text-[#20244d]">Current password
          <input autoComplete="current-password" type="password" required minLength={8} maxLength={128} className="min-h-14 w-full rounded-xl border border-[#d4dcef] bg-[#f6f7ff] px-4 py-3 text-lg outline-none focus:border-[#5146d8] focus:ring-2 focus:ring-[#5146d8]/20" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
        </label>
        <label className="grid gap-2 font-semibold text-[#20244d]">New password
          <input autoComplete="new-password" type="password" required minLength={8} maxLength={128} className="min-h-14 w-full rounded-xl border border-[#d4dcef] bg-[#f6f7ff] px-4 py-3 text-lg outline-none focus:border-[#5146d8] focus:ring-2 focus:ring-[#5146d8]/20" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
        </label>
        <label className="grid gap-2 font-semibold text-[#20244d]">Confirm new password
          <input autoComplete="new-password" type="password" required minLength={8} maxLength={128} className="min-h-14 w-full rounded-xl border border-[#d4dcef] bg-[#f6f7ff] px-4 py-3 text-lg outline-none focus:border-[#5146d8] focus:ring-2 focus:ring-[#5146d8]/20" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
        </label>
        {error && <p role="alert" className="rounded-xl bg-[#fff0f2] px-4 py-3 font-semibold text-[#933b4b]">{error}</p>}
        {success && <p role="status" className="flex items-center gap-2 rounded-xl bg-[#ddf7f2] px-4 py-3 font-semibold text-[#176b61]"><Check size={18} />{success}</p>}
        <button type="submit" disabled={busy} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-[#5146d8] px-5 py-3 font-bold text-white transition hover:bg-[#4035c0] disabled:cursor-not-allowed disabled:opacity-55">{busy ? <><LoaderCircle className="animate-spin" size={18} /> Updating password</> : 'Update password'}</button>
      </form>
    </section>
  )
}
