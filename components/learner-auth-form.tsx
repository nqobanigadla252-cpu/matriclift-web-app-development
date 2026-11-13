'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { authClient } from '@/lib/auth-client'

export function LearnerAuthForm({ role, onAuthenticated }: { role: string; onAuthenticated: (name: string, email: string) => void }) {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-up')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const result = mode === 'sign-up'
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password })
      if (result.error) {
        setError(result.error.message || 'We could not sign you in. Check your details and try again.')
        return
      }
      const accountName = result.data?.user?.name || name.trim() || email.split('@')[0] || 'Learner'
      onAuthenticated(accountName, email.trim())
    } catch {
      setError('We could not connect right now. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="mt-5 space-y-3" onSubmit={submit}>
      {mode === 'sign-up' && <label className="login-label" htmlFor="learner-name">Your name<input id="learner-name" className="login-input" autoComplete="name" required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Thandi Nkosi" /></label>}
      <label className="login-label" htmlFor="learner-email">Email address<input id="learner-email" className="login-input" type="email" autoComplete="email" required maxLength={180} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="e.g. thandi@email.com" /></label>
      <label className="login-label" htmlFor="learner-password">Password<input id="learner-password" className="login-input" type="password" autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} required minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" /></label>
      {error && <p role="alert" className="rounded-xl bg-[#fff0f2] px-4 py-3 text-base font-semibold text-[#933b4b]">{error}</p>}
      <button className="primary-button full-button" type="submit" disabled={busy}>{busy ? <><LoaderCircle className="animate-spin" size={18} /> Please wait</> : <>{mode === 'sign-up' ? 'Create account' : 'Sign in'} <ArrowRight size={17} /></>}</button>
      <div className="flex flex-wrap items-center justify-between gap-3 text-base">
        <button type="button" className="font-semibold text-[#1e4fa3] underline underline-offset-4" onClick={() => { setMode(mode === 'sign-up' ? 'sign-in' : 'sign-up'); setError('') }}>{mode === 'sign-up' ? 'Already have an account? Sign in' : 'New to MatricLift? Create an account'}</button>
        <Link href="/admin/login" className="font-semibold text-[#1e4fa3] underline underline-offset-4">Educator sign in</Link>
      </div>
      <span className="sr-only">Selected learner type: {role}</span>
    </form>
  )
}
