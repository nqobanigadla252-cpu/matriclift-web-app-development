'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, GraduationCap, LoaderCircle } from 'lucide-react'
import { authClient } from '@/lib/auth-client'

export function AdminLoginForm({ accessDenied = false }: { accessDenied?: boolean }) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(accessDenied ? 'This account does not have access to the educator portal.' : '')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const result = await authClient.signIn.email({ email: email.trim(), password })
      if (result.error) {
        setError(result.error.message || 'We could not sign you in. Check your details and try again.')
        return
      }
      router.push('/admin')
      router.refresh()
    } catch {
      setError('We could not connect right now. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#e8f1fa] px-4 py-8 text-lg text-[#0f2748]">
      <section className="w-full max-w-lg rounded-3xl border border-[#d4e1ed] bg-[#f4f9fd] p-6 shadow-xl sm:p-9">
        <Link href="/" className="inline-flex min-h-14 items-center gap-2 font-semibold text-[#1e4fa3] no-underline"><ArrowLeft size={18} /> Learner home</Link>
        <div className="mt-7 flex size-14 items-center justify-center rounded-2xl bg-[#1e4fa3] text-[#f4f9fd]"><GraduationCap size={28} /></div>
        <p className="mt-6 font-bold uppercase tracking-[0.16em] text-[#14a3a3]">Educator space</p>
        <h1 className="mt-2 text-3xl font-extrabold">Sign in to the Admin Portal</h1>
        <p className="mt-3 text-lg text-[#536a84]">Use the email address approved for this MatricLift project.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block font-semibold">Email address<input autoComplete="email" type="email" required maxLength={180} className="mt-2 min-h-14 w-full rounded-xl border border-[#cbdced] bg-[#e8f1fa] px-4 py-3 text-lg outline-none focus:border-[#1e4fa3] focus:ring-2 focus:ring-[#1e4fa3]/20" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label className="block font-semibold">Password<input autoComplete="current-password" type="password" required minLength={8} maxLength={128} className="mt-2 min-h-14 w-full rounded-xl border border-[#cbdced] bg-[#e8f1fa] px-4 py-3 text-lg outline-none focus:border-[#1e4fa3] focus:ring-2 focus:ring-[#1e4fa3]/20" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          {error && <p role="alert" className="rounded-xl bg-[#fff0f2] px-4 py-3 text-lg font-semibold text-[#933b4b]">{error}</p>}
          <button type="submit" disabled={busy} className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#1e4fa3] px-5 py-3 font-bold text-[#f4f9fd] disabled:opacity-55">{busy ? <><LoaderCircle className="animate-spin" size={18} /> Signing in</> : <>Sign in <ArrowRight size={18} /></>}</button>
        </form>
        <p className="mt-5 text-lg text-[#60758e]">Need to set up the approved educator account? Create it from learner sign-up using the authorized project email, then return here.</p>
      </section>
    </main>
  )
}
